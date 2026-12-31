
import json
import re
import urllib.request

from datetime import datetime, timezone
from decimal import Decimal
from uuid import UUID
from zoneinfo import ZoneInfo

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.core.config import settings
from app.core.dependencies import get_current_admin

from app.models.entities import (
    Order,
    OrderMessage,
    OrderStatus,
    Coupon,
    CouponDiscountType,
    Product,
    StockMovement,
    StockMovementType,
)

from app.schemas.dtos import (
    OrderCreate,
    OrderOut,
    StatusUpdate,
    OrderMessageOut,
)

router = APIRouter(tags=["Orders"])

# ============================================================
# TIMEZONE HELPERS
# ============================================================

IST = ZoneInfo("Asia/Kolkata")


def as_ist(value):
    """
    Convert a database datetime to Indian Standard Time.

    Database timestamps without timezone information are
    assumed to represent UTC.
    """

    if not value:
        return None

    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)

    return value.astimezone(IST)


def normalize_order_timestamp(order):
    """
    Convert an order timestamp to IST for API response.
    Call this after database commit/refresh.
    """

    if order and getattr(order, "created_at", None):
        order.created_at = as_ist(order.created_at)

    return order


def normalize_message_timestamp(message):
    """
    Convert a message timestamp to IST for API response.
    Call this after database commit when updating messages.
    """

    if message and getattr(message, "created_at", None):
        message.created_at = as_ist(message.created_at)

    return message


# ============================================================
# GOOGLE APPS SCRIPT EMAIL HELPER
# ============================================================

def send_apps_script_email(data: dict):
    """
    Send an email request to Google Apps Script.

    Email failures must not affect an already placed order.
    """

    apps_script_url = getattr(settings, "apps_script_url", None)
    apps_script_secret = getattr(settings, "apps_script_secret", None)

    if not apps_script_url:
        print("Email not sent: Apps Script URL is not configured.")
        return False

    if not apps_script_secret:
        print("Email not sent: Apps Script secret is not configured.")
        return False

    data["secret"] = apps_script_secret
    data["from_email"] = settings.mail_from_email

    try:
        request_data = json.dumps(data).encode("utf-8")

        request = urllib.request.Request(
            apps_script_url,
            data=request_data,
            headers={"Content-Type": "application/json"},
            method="POST",
        )

        with urllib.request.urlopen(request, timeout=15) as response:
            result = response.read().decode("utf-8")

            print("Apps Script response:", result)

            return response.status == 200

    except Exception as error:
        print("Apps Script email error:", str(error))
        return False


# ============================================================
# ORDER CONFIRMATION EMAIL
# ============================================================

def send_order_confirmation_email(order: Order):
    """
    Send an order confirmation email after the order is saved.
    """

    if not order.email:
        print("Order confirmation skipped: customer email is missing.")
        return

    email_items = []

    for item in order.items or []:
        quantity = int(item.get("quantity", 0))
        price = Decimal(str(item.get("price", 0)))
        subtotal = price * quantity

        email_items.append({
            "product_id": str(item.get("product_id", "")),
            "name": item.get("name", "Product"),
            "quantity": quantity,
            "price": float(price),
            "subtotal": float(subtotal),
        })

    order_created_at = as_ist(order.created_at)

    email_data = {
        "action": "send_order_confirmation",
        "order_id": str(order.id),
        "customer_name": order.customer_name,
        "customer_email": order.email,
        "phone": order.phone,
        "address": order.address,
        "city": getattr(order, "city", None),
        "pincode": getattr(order, "pincode", None),
        "items": email_items,
        "total_amount": float(order.total_amount),
        "status": (
            order.status.value
            if hasattr(order.status, "value")
            else str(order.status)
        ),
        "created_at": (
            order_created_at.isoformat()
            if order_created_at
            else datetime.now(IST).isoformat()
        ),
    }

    send_apps_script_email(email_data)


# ============================================================
# PLACE ORDER
# ============================================================

@router.post("/orders", response_model=OrderOut)
def place_order(
    payload: OrderCreate,
    db: Session = Depends(get_db),
):
    try:
        requested_quantities = {}

        for item in payload.items:
            product_id = item.product_id

            requested_quantities[product_id] = (
                requested_quantities.get(product_id, 0)
                + item.quantity
            )

        products = (
            db.query(Product)
            .filter(Product.id.in_(requested_quantities.keys()))
            .order_by(Product.id)
            .with_for_update()
            .all()
        )

        products_by_id = {
            product.id: product
            for product in products
        }

        # VALIDATE PRODUCTS AND STOCK

        for product_id, quantity in requested_quantities.items():

            product = products_by_id.get(product_id)

            if not product:
                raise HTTPException(
                    status_code=404,
                    detail=f"Product not found: {product_id}",
                )

            if not product.is_active:
                raise HTTPException(
                    status_code=400,
                    detail=f"{product.name} is currently unavailable.",
                )

            if product.stock_quantity < quantity:
                raise HTTPException(
                    status_code=400,
                    detail=(
                        f"Insufficient stock for {product.name}. "
                        f"Available: {product.stock_quantity}, "
                        f"Requested: {quantity}."
                    ),
                )

        # CREATE ORDER WITH DATABASE PRODUCT PRICES

        order_data = payload.model_dump(mode="json")

        email_order_items = []

        for item in payload.items:

            product = products_by_id[item.product_id]
            quantity = int(item.quantity)

            price = Decimal(str(product.price))
            subtotal = price * quantity

            email_order_items.append({
                "product_id": str(product.id),
                "name": product.name,
                "quantity": quantity,
                "price": float(price),
                "subtotal": float(subtotal),
            })

        order_data["items"] = email_order_items

        row = Order(**order_data)

        db.add(row)
        db.flush()

        # REDUCE STOCK AND CREATE SALE MOVEMENTS

        for product_id, quantity in requested_quantities.items():

            product = products_by_id[product_id]

            stock_before = product.stock_quantity
            product.stock_quantity -= quantity
            stock_after = product.stock_quantity

            movement = StockMovement(
                product_id=product.id,
                order_id=row.id,
                movement_type=StockMovementType.SALE,
                quantity=quantity,
                stock_before=stock_before,
                stock_after=stock_after,
                note=f"Stock reduced for order {row.id}",
            )

            db.add(movement)

        db.commit()
        db.refresh(row)

        normalize_order_timestamp(row)

    except Exception:
        db.rollback()
        raise

    # SEND EMAIL AFTER SUCCESSFUL DATABASE COMMIT

    try:
        send_order_confirmation_email(row)

    except Exception as error:
        print("Order confirmation email failed:", str(error))

    return row


# ============================================================
# GET CUSTOMER ORDER
# ============================================================

@router.get("/orders/{order_id}", response_model=OrderOut)
def get_order(
    order_id: UUID,
    phone: str,
    db: Session = Depends(get_db),
):
    row = (
        db.query(Order)
        .filter(
            Order.id == order_id,
            Order.phone == phone,
        )
        .first()
    )

    if not row:
        raise HTTPException(
            status_code=404,
            detail="Order not found. Check order ID and phone number.",
        )

    return normalize_order_timestamp(row)


# ============================================================
# ADMIN ORDER LIST
# ============================================================

@router.get("/admin/orders", response_model=list[OrderOut])
def admin_orders(
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    orders = (
        db.query(Order)
        .order_by(Order.created_at.desc())
        .all()
    )

    for order in orders:
        normalize_order_timestamp(order)

    return orders


# ============================================================
# UPDATE ORDER STATUS
# ============================================================

@router.patch(
    "/admin/orders/{order_id}/status",
    response_model=OrderOut,
)
def update_order_status(
    order_id: UUID,
    payload: StatusUpdate,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin),
):
    try:
        row = (
            db.query(Order)
            .filter(Order.id == order_id)
            .with_for_update()
            .first()
        )

        if not row:
            raise HTTPException(
                status_code=404,
                detail="Order not found",
            )

        if (
            row.status == OrderStatus.CANCELLED
            and payload.status != OrderStatus.CANCELLED
        ):
            raise HTTPException(
                status_code=400,
                detail="A cancelled order cannot be reopened.",
            )

        # RESTORE STOCK ONLY ONCE WHEN CANCELLED

        if (
            payload.status == OrderStatus.CANCELLED
            and row.status != OrderStatus.CANCELLED
        ):

            requested_quantities = {}

            for item in row.items:
                product_id = UUID(str(item["product_id"]))
                quantity = int(item["quantity"])

                requested_quantities[product_id] = (
                    requested_quantities.get(product_id, 0)
                    + quantity
                )

            products = (
                db.query(Product)
                .filter(
                    Product.id.in_(requested_quantities.keys())
                )
                .order_by(Product.id)
                .with_for_update()
                .all()
            )

            products_by_id = {
                product.id: product
                for product in products
            }

            for product_id in requested_quantities:

                if product_id not in products_by_id:
                    raise HTTPException(
                        status_code=400,
                        detail=(
                            f"Cannot restore stock. "
                            f"Product {product_id} not found."
                        ),
                    )

            for product_id, quantity in requested_quantities.items():

                product = products_by_id[product_id]

                stock_before = product.stock_quantity
                product.stock_quantity += quantity
                stock_after = product.stock_quantity

                movement = StockMovement(
                    product_id=product.id,
                    order_id=row.id,
                    movement_type=StockMovementType.RETURN,
                    quantity=quantity,
                    stock_before=stock_before,
                    stock_after=stock_after,
                    note=f"Stock restored for cancelled order {row.id}",
                )

                db.add(movement)

        row.status = payload.status
        row.admin_note = payload.admin_note

        db.commit()
        db.refresh(row)

        return normalize_order_timestamp(row)

    except Exception:
        db.rollback()
        raise


# ============================================================
# VALIDATE CUSTOMER COUPON
# ============================================================

@router.post("/coupons/validate")
def validate_coupon(
    payload: dict,
    db: Session = Depends(get_db),
):
    code = str(
        payload.get("coupon_code", "")
    ).strip().upper()

    order_amount = Decimal(
        str(payload.get("order_amount", 0))
    )

    phone = re.sub(
        r"\D",
        "",
        str(payload.get("phone", ""))
    )

    if len(phone) == 12 and phone.startswith("91"):
        phone = phone[2:]

    if len(phone) != 10:
        raise HTTPException(
            status_code=400,
            detail="Enter a valid phone number",
        )

    if not code:
        raise HTTPException(
            status_code=400,
            detail="Enter coupon code",
        )

    if order_amount <= 0:
        raise HTTPException(
            status_code=400,
            detail="Invalid order amount",
        )

    coupon = (
        db.query(Coupon)
        .filter(Coupon.code == code)
        .first()
    )

    if not coupon:
        raise HTTPException(
            status_code=404,
            detail="Invalid coupon code",
        )

    if not coupon.is_active:
        raise HTTPException(
            status_code=400,
            detail="Coupon is inactive",
        )

    if coupon.expires_at and coupon.expires_at <= datetime.utcnow():
        raise HTTPException(
            status_code=400,
            detail="Coupon has expired",
        )

    previous_orders = (
        db.query(Order)
        .filter(Order.coupon_code == coupon.code)
        .all()
    )

    for previous_order in previous_orders:

        previous_phone = re.sub(
            r"\D",
            "",
            str(previous_order.phone or "")
        )

        if (
            len(previous_phone) == 12
            and previous_phone.startswith("91")
        ):
            previous_phone = previous_phone[2:]

        if previous_phone == phone:
            raise HTTPException(
                status_code=400,
                detail=(
                    "This coupon has already been used "
                    "with this phone number."
                ),
            )

    if (
        coupon.usage_limit is not None
        and coupon.used_count >= coupon.usage_limit
    ):
        raise HTTPException(
            status_code=400,
            detail="Coupon usage limit reached",
        )

    if order_amount < Decimal(str(coupon.min_order_amount)):
        raise HTTPException(
            status_code=400,
            detail=f"Minimum order amount is ₹{coupon.min_order_amount}",
        )

    if coupon.discount_type == CouponDiscountType.PERCENTAGE:

        discount = (
            order_amount
            * Decimal(str(coupon.discount_value))
            / Decimal("100")
        )

    else:
        discount = Decimal(str(coupon.discount_value))

    if coupon.max_discount is not None:
        discount = min(
            discount,
            Decimal(str(coupon.max_discount)),
        )

    discount = min(discount, order_amount)
    final_amount = order_amount - discount

    return {
        "message": "Coupon applied successfully",
        "coupon_code": coupon.code,
        "discount_amount": float(discount),
        "final_amount": float(final_amount),
    }


# ============================================================
# AVAILABLE COUPONS
# ============================================================

@router.get("/coupons/available")
def get_available_coupons(
    db: Session = Depends(get_db),
):
    now = datetime.utcnow()

    coupons = (
        db.query(Coupon)
        .filter(
            Coupon.is_active.is_(True),
            Coupon.expires_at > now,
            (
                Coupon.usage_limit.is_(None)
                | (Coupon.used_count < Coupon.usage_limit)
            ),
        )
        .order_by(Coupon.created_at.desc())
        .all()
    )

    return [
        {
            "code": coupon.code,
            "discount_type": coupon.discount_type.value,
            "discount_value": float(coupon.discount_value),
            "min_order_amount": float(coupon.min_order_amount),
            "max_discount": (
                float(coupon.max_discount)
                if coupon.max_discount is not None
                else None
            ),
            "expires_at": coupon.expires_at,
        }
        for coupon in coupons
    ]


# ============================================================
# CUSTOMER CANCEL ORDER
# ============================================================

@router.patch(
    "/orders/{order_id}/cancel",
    response_model=OrderOut,
)
def cancel_customer_order(
    order_id: UUID,
    phone: str,
    db: Session = Depends(get_db),
):
    try:
        row = (
            db.query(Order)
            .filter(
                Order.id == order_id,
                Order.phone == phone,
            )
            .with_for_update()
            .first()
        )

        if not row:
            raise HTTPException(
                status_code=404,
                detail="Order not found. Check order ID and phone number.",
            )

        if row.status == OrderStatus.CANCELLED:
            raise HTTPException(
                status_code=400,
                detail="This order has already been cancelled.",
            )

        cancellable_statuses = [
            OrderStatus.PLACED,
            OrderStatus.UNDER_REVIEW,
            OrderStatus.CONFIRMED,
        ]

        if row.status not in cancellable_statuses:
            raise HTTPException(
                status_code=400,
                detail="This order can no longer be cancelled.",
            )

        requested_quantities = {}

        for item in row.items:
            product_id = UUID(str(item["product_id"]))
            quantity = int(item["quantity"])

            requested_quantities[product_id] = (
                requested_quantities.get(product_id, 0) + quantity
            )

        products = (
            db.query(Product)
            .filter(
                Product.id.in_(requested_quantities.keys())
            )
            .order_by(Product.id)
            .with_for_update()
            .all()
        )

        products_by_id = {
            product.id: product
            for product in products
        }

        for product_id in requested_quantities:

            if product_id not in products_by_id:
                raise HTTPException(
                    status_code=400,
                    detail=(
                        f"Cannot restore stock. "
                        f"Product {product_id} not found."
                    ),
                )

        for product_id, quantity in requested_quantities.items():

            product = products_by_id[product_id]

            stock_before = product.stock_quantity
            product.stock_quantity += quantity
            stock_after = product.stock_quantity

            movement = StockMovement(
                product_id=product.id,
                order_id=row.id,
                movement_type=StockMovementType.RETURN,
                quantity=quantity,
                stock_before=stock_before,
                stock_after=stock_after,
                note=(
                    f"Stock restored for customer-cancelled order {row.id}"
                ),
            )

            db.add(movement)

        row.status = OrderStatus.CANCELLED

        db.commit()
        db.refresh(row)

        return normalize_order_timestamp(row)

    except Exception:
        db.rollback()
        raise


# ============================================================
# CALL GOOGLE APPS SCRIPT
# ============================================================

def call_apps_script(data: dict):
    """
    Send a request to Google Apps Script and return its JSON response.
    Used for fetching customer messages and sending admin replies.
    """

    payload = {
        **data,
        "secret": settings.apps_script_secret,
        "from_email": settings.mail_from_email,
    }

    request = urllib.request.Request(
        settings.apps_script_url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(request, timeout=30) as response:

            response_text = response.read().decode("utf-8")

            print("Apps Script HTTP status:", response.status)
            print("Apps Script response:", response_text)

            result = json.loads(response_text)

            if not result.get("success"):

                error_message = result.get(
                    "message",
                    result.get("error", "Unknown Apps Script error"),
                )

                print("Apps Script operation failed:", error_message)

                raise HTTPException(
                    status_code=502,
                    detail=f"Apps Script error: {error_message}",
                )

            return result

    except HTTPException:
        raise

    except Exception as error:

        print("Apps Script communication error:", repr(error))

        raise HTTPException(
            status_code=502,
            detail=f"Apps Script communication error: {str(error)}",
        )


# ============================================================
# SYNC CUSTOMER MESSAGES
# ============================================================

def sync_customer_messages(db: Session):
    """
    Fetch messages from Google Sheets and save missing messages
    into PostgreSQL without importing duplicates.

    All timestamps are normalized to UTC before saving.
    """

    result = call_apps_script({
        "action": "get_customer_messages",
    })

    messages = result.get("messages", [])
    synced_count = 0

    try:

        for item in messages:

            order_id_text = str(
                item.get("order_id") or ""
            ).strip()

            message_text = str(
                item.get("message") or ""
            ).strip()

            thread_id = str(
                item.get("gmail_thread_id") or ""
            ).strip()

            gmail_message_id = str(
                item.get("gmail_message_id") or ""
            ).strip()

            if not order_id_text or not message_text:
                continue

            try:
                order_id = UUID(order_id_text)
            except ValueError:
                continue

            order = (
                db.query(Order)
                .filter(Order.id == order_id)
                .first()
            )

            if not order:
                continue

            sender_name = str(
                item.get("sender_name") or ""
            ).strip()

            customer_email = str(
                item.get("email") or ""
            ).strip()

            is_admin = (
                sender_name.lower() == "nattu masala (you)"
            )

            sender_type = "admin" if is_admin else "customer"

            if not is_admin:

                if (
                    not order.email
                    or customer_email.lower() != order.email.lower()
                ):
                    continue

            if gmail_message_id:

                existing = (
                    db.query(OrderMessage)
                    .filter(
                        OrderMessage.gmail_message_id == gmail_message_id
                    )
                    .first()
                )

                if existing:
                    continue

            else:

                existing_query = (
                    db.query(OrderMessage)
                    .filter(
                        OrderMessage.order_id == order_id,
                        OrderMessage.sender_type == sender_type,
                        OrderMessage.message == message_text,
                    )
                )

                if thread_id:
                    existing_query = existing_query.filter(
                        OrderMessage.gmail_thread_id == thread_id
                    )

                if existing_query.first():
                    continue

            # CONVERT GOOGLE SHEETS TIMESTAMP TO UTC

            received_at = item.get("received_at")

            created_at = datetime.now(timezone.utc)

            if received_at:

                try:
                    parsed_date = datetime.fromisoformat(
                        str(received_at).replace("Z", "+00:00")
                    )

                    if parsed_date.tzinfo is None:
                        parsed_date = parsed_date.replace(tzinfo=IST)

                    created_at = parsed_date.astimezone(timezone.utc)

                except (ValueError, TypeError):
                    print(
                        "Invalid Google Sheets message timestamp:",
                        received_at,
                    )

            new_message = OrderMessage(
                order_id=order_id,
                sender_type=sender_type,
                sender_name=sender_name or None,
                sender_email=customer_email or None,
                message=message_text,
                gmail_thread_id=thread_id or None,
                gmail_message_id=gmail_message_id or None,
                is_read=is_admin,
                created_at=created_at,
            )

            db.add(new_message)
            synced_count += 1

        db.commit()

        print(
            f"Customer message sync completed: {synced_count} new messages"
        )

        return synced_count

    except Exception:
        db.rollback()
        raise


# ============================================================
# ADMIN MESSAGE CONVERSATION LIST
# ============================================================

@router.get("/admin/messages")
def get_admin_messages(
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    sync_customer_messages(db)

    messages = (
        db.query(OrderMessage)
        .order_by(desc(OrderMessage.created_at))
        .all()
    )

    conversations = []
    seen_orders = set()

    for message in messages:

        if message.order_id in seen_orders:
            continue

        seen_orders.add(message.order_id)

        order = (
            db.query(Order)
            .filter(Order.id == message.order_id)
            .first()
        )

        if not order:
            continue

        unread_count = (
            db.query(OrderMessage)
            .filter(
                OrderMessage.order_id == order.id,
                OrderMessage.sender_type == "customer",
                OrderMessage.is_read.is_(False),
            )
            .count()
        )

        conversations.append({
            "order_id": str(order.id),
            "customer_name": order.customer_name,
            "customer_email": order.email,
            "order_status": order.status,
            "latest_message": message.message,
            "latest_sender": message.sender_type,
            "latest_message_at": as_ist(message.created_at),
            "unread_count": unread_count,
        })

    return conversations


# ============================================================
# GET MESSAGES FOR ONE ORDER
# ============================================================

@router.get(
    "/admin/orders/{order_id}/messages",
    response_model=list[OrderMessageOut],
)
def get_order_messages(
    order_id: UUID,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    order = (
        db.query(Order)
        .filter(Order.id == order_id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found",
        )

    messages = (
        db.query(OrderMessage)
        .filter(OrderMessage.order_id == order_id)
        .order_by(OrderMessage.created_at.asc())
        .all()
    )

    for message in messages:

        if message.sender_type == "customer":
            message.is_read = True

    # Commit read-status changes BEFORE formatting timestamps.
    # This prevents IST timestamps from being written into the database.

    db.commit()

    for message in messages:
        db.refresh(message)
        normalize_message_timestamp(message)

    return messages


# ============================================================
# TEST APPS SCRIPT EMAIL
# ============================================================

@router.post("/test-apps-script-email")
def test_apps_script_email():

    result = send_apps_script_email({
        "action": "send_order_confirmation",
        "order_id": "TEST-001",
        "customer_name": "Nattu Masala Customer",
        "customer_email": "nattumasala@gmail.com",
        "phone": "",
        "address": "Test Address",
        "city": "Salem",
        "pincode": "636001",
        "items": [
            {
                "name": "Chilli Powder",
                "quantity": 1,
                "price": 149.99,
                "subtotal": 149.99,
            }
        ],
        "total_amount": 149.99,
        "status": "placed",
        "created_at": datetime.now(IST).isoformat(),
    })

    if not result:
        raise HTTPException(
            status_code=502,
            detail=(
                "Apps Script email request failed. "
                "Check backend terminal."
            ),
        )

    return {
        "message": "request sent successfully"
    }


# ============================================================
# ADMIN SEND CUSTOMER REPLY
# ============================================================

@router.post("/admin/orders/{order_id}/reply")
def send_admin_customer_reply(
    order_id: UUID,
    payload: dict,
    db: Session = Depends(get_db),
    admin=Depends(get_current_admin),
):
    message_text = str(
        payload.get("message", "")
    ).strip()

    if not message_text:
        raise HTTPException(
            status_code=400,
            detail="Reply message cannot be empty",
        )

    if len(message_text) > 5000:
        raise HTTPException(
            status_code=400,
            detail="Reply cannot exceed 5000 characters",
        )

    order = (
        db.query(Order)
        .filter(Order.id == order_id)
        .first()
    )

    if not order:
        raise HTTPException(
            status_code=404,
            detail="Order not found",
        )

    if not order.email:
        raise HTTPException(
            status_code=400,
            detail="Customer email is unavailable",
        )

    latest_message = (
        db.query(OrderMessage)
        .filter(
            OrderMessage.order_id == order_id,
            OrderMessage.gmail_thread_id.isnot(None),
        )
        .order_by(OrderMessage.created_at.desc())
        .first()
    )

    if not latest_message or not latest_message.gmail_thread_id:
        raise HTTPException(
            status_code=400,
            detail="Gmail conversation thread not found",
        )

    result = call_apps_script({
        "action": "send_admin_reply",
        "order_id": str(order.id),
        "customer_email": order.email,
        "thread_id": latest_message.gmail_thread_id,
        "reply_text": message_text,
    })

    gmail_message_id = str(
        result.get("gmail_message_id") or ""
    ).strip()

    gmail_thread_id = str(
        result.get("gmail_thread_id")
        or latest_message.gmail_thread_id
    ).strip()

    if not gmail_message_id:
        raise HTTPException(
            status_code=502,
            detail="Gmail sent the reply but did not return its message ID.",
        )

    # Protect against duplicate database records.
    existing = (
        db.query(OrderMessage)
        .filter(
            OrderMessage.gmail_message_id == gmail_message_id
        )
        .first()
    )

    if existing:
        return {
            "success": True,
            "message": "Reply already saved",
            "data": OrderMessageOut.model_validate(existing),
        }

    # Use Gmail's original sent timestamp.
    sent_at = datetime.now(timezone.utc)

    sent_at_value = result.get("sent_at")

    if sent_at_value:
        try:
            sent_at = datetime.fromisoformat(
                str(sent_at_value).replace("Z", "+00:00")
            )

            if sent_at.tzinfo is None:
                sent_at = sent_at.replace(tzinfo=timezone.utc)

            sent_at = sent_at.astimezone(timezone.utc)

        except (ValueError, TypeError):
            print("Invalid Gmail sent timestamp:", sent_at_value)

    admin_message = OrderMessage(
        order_id=order.id,
        sender_type="admin",
        sender_name="Nattu Masala (You)",
        sender_email=None,
        message=message_text,
        gmail_thread_id=gmail_thread_id,
        gmail_message_id=gmail_message_id,
        is_read=True,
        created_at=sent_at,
    )

    try:
        db.add(admin_message)
        db.commit()
        db.refresh(admin_message)

        return {
            "success": True,
            "message": "Reply sent successfully",
            "data": OrderMessageOut.model_validate(admin_message),
        }

    except Exception:
        db.rollback()
        raise

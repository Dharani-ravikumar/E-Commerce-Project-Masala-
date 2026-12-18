
import logging
import traceback
from datetime import datetime
from pathlib import Path
from uuid import UUID, uuid4

from fastapi import (
    APIRouter,
    Depends,
    UploadFile,
    File,
    HTTPException,
)
from pydantic import BaseModel
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.db.session import get_db
from app.models.entities import (
    Admin,
    Category,
    Coupon,
    Product,
    StockMovement,
    StockMovementType,
    HeroBanner,
    ContactMessage,
        
)
from app.schemas.dtos import (
    AdminLogin,
    CouponCreate,
    CouponOut,
    InventoryItemOut,
    StockMovementCreate,
    StockMovementOut,
    MinimumStockUpdate,
    ContactMessageCreate,  
    ContactMessageOut,  
)
from app.core.security import verify_password, create_access_token
from app.core.dependencies import get_current_admin
from app.services.storage import upload_image


router = APIRouter(tags=["Admin"])

logger = logging.getLogger(__name__)


# =====================================================
# HERO BANNER SCHEMA
# =====================================================

class HeroBannerUpdate(BaseModel):
    eyebrow: str = "Rooted in tradition · Made with care"
    heading: str
    subtitle: str
    image_url: str | None = None
    button_text: str = "Explore our blends"
    button_link: str = "/shop"
    secondary_button_text: str = "Our story"
    secondary_button_link: str = "#our-story"
    badge_title: str = "A pinch of home."
    badge_subtitle: str = "A whole lot of flavour."
    is_active: bool = True


# =====================================================
# HERO BANNER RESPONSE HELPER
# =====================================================

def hero_banner_to_dict(banner):
    if not banner:
        return None

    return {
        "id": str(banner.id),
        "eyebrow": banner.eyebrow,
        "heading": banner.heading,
        "subtitle": banner.subtitle,
        "image_url": banner.image_url,
        "button_text": banner.button_text,
        "button_link": banner.button_link,
        "secondary_button_text": banner.secondary_button_text,
        "secondary_button_link": banner.secondary_button_link,
        "badge_title": banner.badge_title,
        "badge_subtitle": banner.badge_subtitle,
        "is_active": banner.is_active,
        "updated_at": (
            banner.updated_at.isoformat()
            if banner.updated_at else None
        )
    }


# =====================================================
# ADMIN LOGIN
# =====================================================

@router.post("/admin/login")
def login(
    payload: AdminLogin,
    db: Session = Depends(get_db)
):
    admin = db.query(Admin).filter(
        Admin.username == payload.username
    ).first()

    if not admin or not verify_password(
        payload.password,
        admin.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Incorrect username or password"
        )

    return {
        "access_token": create_access_token(admin.username),
        "token_type": "bearer"
    }


# =====================================================
# PRODUCT IMAGE UPLOAD
# =====================================================

@router.post("/admin/images/upload")
def upload_product_image(
    file: UploadFile = File(...),
    _: object = Depends(get_current_admin)
):
    allowed = {
        "image/jpeg",
        "image/png",
        "image/webp"
    }

    if file.content_type not in allowed:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed"
        )

    ext = Path(file.filename or "image.webp").suffix.lower() or ".webp"
    key = f"products/{uuid4()}{ext}"

    url = upload_image(
        file.file,
        key,
        file.content_type
    )

    return {
        "object_key": key,
        "image_url": url
    }


# =====================================================
# CATEGORY IMAGE UPLOAD
# =====================================================

@router.post("/admin/categories/{category_id}/image")
def upload_category_image(
    category_id: UUID,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin)
):
    category = db.query(Category).filter(
        Category.id == category_id
    ).first()

    if not category:
        raise HTTPException(
            status_code=404,
            detail="Category not found"
        )

    allowed = {
        "image/jpeg",
        "image/png",
        "image/webp"
    }

    if file.content_type not in allowed:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed"
        )

    ext = Path(file.filename or "image.jpeg").suffix.lower() or ".jpeg"
    key = f"categories/{uuid4()}{ext}"

    url = upload_image(
        file.file,
        key,
        file.content_type
    )

    category.image_url = url

    db.commit()
    db.refresh(category)

    return {
        "message": "Category image uploaded successfully",
        "image_url": category.image_url
    }


# =====================================================
# HERO BANNER APIs
# =====================================================

# 1. PUBLIC: GET ACTIVE HERO BANNER

@router.get("/hero-banner")
def get_public_hero_banner(
    db: Session = Depends(get_db)
):
    banner = db.query(HeroBanner).filter(
        HeroBanner.is_active == True
    ).first()

    return hero_banner_to_dict(banner)


# 2. ADMIN: GET HERO BANNER

@router.get("/admin/hero-banner")
def get_admin_hero_banner(
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin)
):
    banner = db.query(HeroBanner).first()

    return hero_banner_to_dict(banner)


# 3. ADMIN: CREATE OR UPDATE HERO BANNER

@router.put("/admin/hero-banner")
def update_hero_banner(
    payload: HeroBannerUpdate,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin)
):
    print("PUT HERO BANNER API CALLED", flush=True)

    try:
        print("HERO BANNER SAVE STARTED", flush=True)

        banner = db.query(HeroBanner).first()

        data = payload.model_dump()

        if banner:
            for key, value in data.items():
                setattr(banner, key, value)
        else:
            banner = HeroBanner(**data)
            db.add(banner)

        db.commit()
        db.refresh(banner)

        return {
            "message": "Hero banner saved successfully",
            "banner": hero_banner_to_dict(banner)
        }

    except Exception as exc:
        db.rollback()

        print("HERO BANNER SAVE FAILED:", repr(exc), flush=True)

        logger.exception("Hero banner save failed")

        raise HTTPException(
            status_code=500,
            detail=f"Hero banner save failed: {repr(exc)}"
        )
# 4. ADMIN: UPLOAD HERO BANNER IMAGE

@router.post("/admin/hero-banner/image")
def upload_hero_banner_image(
    file: UploadFile = File(...),
    _: object = Depends(get_current_admin)
):
    allowed = {
        "image/jpeg",
        "image/png",
        "image/webp"
    }

    if file.content_type not in allowed:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed"
        )

    ext = Path(file.filename or "hero.webp").suffix.lower() or ".webp"
    key = f"hero-banners/{uuid4()}{ext}"

    url = upload_image(
        file.file,
        key,
        file.content_type
    )

    return {
        "message": "Hero banner image uploaded successfully",
        "image_url": url
    }


# =====================================================
# COUPON APIs
# =====================================================

# 1. GET ALL COUPONS

@router.get(
    "/admin/coupons",
    response_model=list[CouponOut]
)
def get_coupons(
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin)
):
    coupons = db.query(Coupon).order_by(
        Coupon.created_at.desc()
    ).all()

    return coupons


# 2. CREATE COUPON

@router.post(
    "/admin/coupons",
    response_model=CouponOut
)
def create_coupon(
    payload: CouponCreate,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin)
):
    existing_coupon = db.query(Coupon).filter(
        Coupon.code == payload.code
    ).first()

    if existing_coupon:
        raise HTTPException(
            status_code=400,
            detail="Coupon code already exists"
        )

    coupon = Coupon(**payload.model_dump())

    db.add(coupon)

    try:
        db.commit()
        db.refresh(coupon)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=400,
            detail="Coupon code already exists"
        )

    return coupon


# 3. UPDATE COUPON

@router.put(
    "/admin/coupons/{coupon_id}",
    response_model=CouponOut
)
def update_coupon(
    coupon_id: UUID,
    payload: CouponCreate,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin)
):
    coupon = db.query(Coupon).filter(
        Coupon.id == coupon_id
    ).first()

    if not coupon:
        raise HTTPException(
            status_code=404,
            detail="Coupon not found"
        )

    existing_coupon = db.query(Coupon).filter(
        Coupon.code == payload.code,
        Coupon.id != coupon_id
    ).first()

    if existing_coupon:
        raise HTTPException(
            status_code=400,
            detail="Coupon code already exists"
        )

    for key, value in payload.model_dump().items():
        setattr(coupon, key, value)

    try:
        db.commit()
        db.refresh(coupon)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=400,
            detail="Unable to update coupon"
        )

    return coupon


# 4. DELETE COUPON

@router.delete("/admin/coupons/{coupon_id}")
def delete_coupon(
    coupon_id: UUID,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin)
):
    coupon = db.query(Coupon).filter(
        Coupon.id == coupon_id
    ).first()

    if not coupon:
        raise HTTPException(
            status_code=404,
            detail="Coupon not found"
        )

    db.delete(coupon)
    db.commit()

    return {
        "message": "Coupon deleted successfully"
    }


# =====================================================
# INVENTORY APIs
# =====================================================

# 1. GET ALL INVENTORY

@router.get(
    "/admin/inventory",
    response_model=list[InventoryItemOut]
)
def get_inventory(
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin)
):
    products = db.query(Product).order_by(
        Product.name.asc()
    ).all()

    inventory = []

    for product in products:

        if product.stock_quantity <= 0:
            stock_status = "Out of Stock"

        elif product.stock_quantity <= product.min_stock_level:
            stock_status = "Low Stock"

        else:
            stock_status = "In Stock"

        inventory.append({
            "id": product.id,
            "name": product.name,
            "slug": product.slug,
            "image_url": product.image_url,
            "stock_quantity": product.stock_quantity,
            "min_stock_level": product.min_stock_level,
            "stock_status": stock_status
        })

    return inventory


# 2. ADD OR REDUCE STOCK

@router.post(
    "/admin/inventory/{product_id}/movements",
    response_model=StockMovementOut
)
def create_stock_movement(
    product_id: UUID,
    payload: StockMovementCreate,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin)
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).with_for_update().first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    stock_before = product.stock_quantity

    if payload.movement_type in (
        StockMovementType.SALE,
        StockMovementType.DAMAGE
    ):
        quantity_change = -payload.quantity

    else:
        quantity_change = payload.quantity

    stock_after = stock_before + quantity_change

    if stock_after < 0:
        raise HTTPException(
            status_code=400,
            detail=f"Insufficient stock. Available stock: {stock_before}"
        )

    product.stock_quantity = stock_after

    movement = StockMovement(
        product_id=product.id,
        movement_type=payload.movement_type,
        quantity=abs(payload.quantity),
        stock_before=stock_before,
        stock_after=stock_after,
        note=payload.note
    )

    db.add(movement)

    try:
        db.commit()
        db.refresh(movement)

    except Exception:
        db.rollback()
        raise

    return movement


# 3. UPDATE MINIMUM STOCK LEVEL

@router.patch(
    "/admin/inventory/{product_id}/minimum-stock"
)
def update_minimum_stock(
    product_id: UUID,
    payload: MinimumStockUpdate,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin)
):
    product = db.query(Product).filter(
        Product.id == product_id
    ).first()

    if not product:
        raise HTTPException(
            status_code=404,
            detail="Product not found"
        )

    product.min_stock_level = payload.min_stock_level

    db.commit()
    db.refresh(product)

    return {
        "message": "Minimum stock level updated successfully",
        "product_id": product.id,
        "min_stock_level": product.min_stock_level
    }


# 4. GET STOCK MOVEMENT HISTORY

@router.get(
    "/admin/inventory/movements",
    response_model=list[StockMovementOut]
)
def get_stock_movements(
    product_id: UUID | None = None,
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin)
):
    query = db.query(StockMovement)

    if product_id:
        query = query.filter(
            StockMovement.product_id == product_id
        )

    movements = query.order_by(
        StockMovement.created_at.desc()
    ).limit(200).all()

    return movements

# =====================================================
# CONTACT MESSAGE APIs
# =====================================================

# 1. CUSTOMER: SUBMIT CONTACT MESSAGE

@router.post(
    "/contact-messages",
    response_model=ContactMessageOut
)
def create_contact_message(
    payload: ContactMessageCreate,
    db: Session = Depends(get_db)
):
    contact_message = ContactMessage(
        name=payload.name.strip(),
        email=str(payload.email).strip().lower(),
        subject=payload.subject.strip(),
        message=payload.message.strip()
    )

    db.add(contact_message)

    try:
        db.commit()
        db.refresh(contact_message)

    except Exception:
        db.rollback()
        logger.exception("Contact message submission failed")

        raise HTTPException(
            status_code=500,
            detail="Unable to submit your message. Please try again."
        )

    return contact_message

# 2. ADMIN: VIEW ALL CONTACT MESSAGES

@router.get(
    "/admin/contact-messages",
    response_model=list[ContactMessageOut]
)
def get_contact_messages(
    db: Session = Depends(get_db),
    _: object = Depends(get_current_admin)
):
    messages = (
        db.query(ContactMessage)
        .order_by(
            ContactMessage.created_at.desc(),
            ContactMessage.id.desc()
        )
        .all()
    )

    return messages
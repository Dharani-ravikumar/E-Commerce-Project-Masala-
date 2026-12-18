
import enum
import uuid
from uuid import uuid4
from datetime import datetime, timezone

from sqlalchemy import (
    String,
    Text,
    Integer,
    Boolean,
    DateTime,
    ForeignKey,
    Enum,
    Numeric,
)
from sqlalchemy.dialects.postgresql import UUID, JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


# ---------------- ENUMS ----------------

class SpiceLevel(str, enum.Enum):
    MILD = "mild"
    MEDIUM = "medium"
    SPICY = "spicy"


class OrderStatus(str, enum.Enum):
    PLACED = "placed"
    UNDER_REVIEW = "under_review"
    CONFIRMED = "confirmed"
    SHIPPED = "shipped"
    DELIVERED = "delivered"
    CANCELLED = "cancelled"


class CouponDiscountType(str, enum.Enum):
    PERCENTAGE = "percentage"
    FIXED = "fixed"


class StockMovementType(str, enum.Enum):
    PURCHASE = "purchase"
    SALE = "sale"
    RETURN = "return"
    DAMAGE = "damage"
    ADJUSTMENT = "adjustment"


# ---------------- CATEGORY MODEL ----------------

class Category(Base):
    __tablename__ = "categories"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid4
    )

    name: Mapped[str] = mapped_column(
        String(120),
        unique=True,
        nullable=False
    )

    slug: Mapped[str] = mapped_column(
        String(140),
        unique=True,
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(Text)
    image_url: Mapped[str | None] = mapped_column(Text)

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )

    products: Mapped[list["Product"]] = relationship(
        back_populates="category"
    )


# ---------------- PRODUCT MODEL ----------------

class Product(Base):
    __tablename__ = "products"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid4
    )

    category_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("categories.id", ondelete="SET NULL")
    )

    name: Mapped[str] = mapped_column(
        String(180),
        nullable=False
    )

    slug: Mapped[str] = mapped_column(
        String(200),
        unique=True,
        nullable=False
    )

    description: Mapped[str | None] = mapped_column(Text)
    ingredients: Mapped[str | None] = mapped_column(Text)

    price: Mapped[float] = mapped_column(
        Numeric(10, 2),
        nullable=False
    )

    mrp: Mapped[float | None] = mapped_column(
        Numeric(10, 2)
    )

    weight: Mapped[str] = mapped_column(
        String(50),
        default="100 g"
    )

    spice_level: Mapped[SpiceLevel] = mapped_column(
        Enum(SpiceLevel),
        default=SpiceLevel.MEDIUM
    )

    stock_quantity: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False
    )

    min_stock_level: Mapped[int] = mapped_column(
        Integer,
        default=5,
        nullable=False
    )

    image_url: Mapped[str | None] = mapped_column(Text)

    is_bestseller: Mapped[bool] = mapped_column(
        Boolean,
        default=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )

    category: Mapped[Category | None] = relationship(
        back_populates="products"
    )

    stock_movements: Mapped[list["StockMovement"]] = relationship(
        back_populates="product",
        cascade="all, delete-orphan"
    )


# ---------------- ORDER MODEL ----------------

class Order(Base):
    __tablename__ = "orders"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid4
    )

    customer_name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    phone: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    email: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True
    )

    address: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    city: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    pincode: Mapped[str] = mapped_column(
        String(10),
        nullable=False
    )

    items: Mapped[list] = mapped_column(
        JSONB,
        nullable=False
    )

    total_amount: Mapped[float] = mapped_column(
        Numeric(10, 2),
        nullable=False
    )

    coupon_code: Mapped[str | None] = mapped_column(
        String(50),
        nullable=True
    )

    discount_amount: Mapped[float] = mapped_column(
        Numeric(10, 2),
        default=0,
        nullable=False
    )

    status: Mapped[OrderStatus] = mapped_column(
        Enum(OrderStatus),
        default=OrderStatus.PLACED,
        nullable=False
    )

    admin_note: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    # Store order timestamps as timezone-aware UTC
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )


# ---------------- ADMIN MODEL ----------------

class Admin(Base):
    __tablename__ = "admins"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid4
    )

    username: Mapped[str] = mapped_column(
        String(100),
        unique=True,
        nullable=False
    )

    password_hash: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )


# ---------------- COUPON MODEL ----------------

class Coupon(Base):
    __tablename__ = "coupons"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid4
    )

    code: Mapped[str] = mapped_column(
        String(50),
        unique=True,
        nullable=False,
        index=True
    )

    discount_type: Mapped[CouponDiscountType] = mapped_column(
        Enum(CouponDiscountType),
        nullable=False
    )

    discount_value: Mapped[float] = mapped_column(
        Numeric(10, 2),
        nullable=False
    )

    min_order_amount: Mapped[float] = mapped_column(
        Numeric(10, 2),
        default=0
    )

    max_discount: Mapped[float | None] = mapped_column(
        Numeric(10, 2),
        nullable=True
    )

    usage_limit: Mapped[int | None] = mapped_column(
        Integer,
        nullable=True
    )

    used_count: Mapped[int] = mapped_column(
        Integer,
        default=0
    )

    expires_at: Mapped[datetime] = mapped_column(
        DateTime,
        nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow
    )


# ---------------- STOCK MOVEMENT MODEL ----------------

class StockMovement(Base):
    __tablename__ = "stock_movements"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid4
    )

    product_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("products.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    order_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("orders.id", ondelete="SET NULL"),
        nullable=True
    )

    movement_type: Mapped[StockMovementType] = mapped_column(
        Enum(StockMovementType, name="stockmovementtype"),
        nullable=False
    )

    quantity: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    stock_before: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    stock_after: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    note: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    # Store stock movement timestamps in timezone-aware UTC
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    product: Mapped["Product"] = relationship(
        back_populates="stock_movements"
    )


# ---------------- HERO BANNER MODEL ----------------

class HeroBanner(Base):
    __tablename__ = "hero_banners"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid4
    )

    eyebrow: Mapped[str] = mapped_column(
        String(180),
        default="Rooted in tradition · Made with care"
    )

    heading: Mapped[str] = mapped_column(
        String(250),
        nullable=False,
        default="Bring home the real taste of tradition."
    )

    subtitle: Mapped[str | None] = mapped_column(Text)

    image_url: Mapped[str | None] = mapped_column(Text)

    button_text: Mapped[str] = mapped_column(
        String(100),
        default="Explore our blends"
    )

    button_link: Mapped[str] = mapped_column(
        String(250),
        default="/shop"
    )

    secondary_button_text: Mapped[str] = mapped_column(
        String(100),
        default="Our story"
    )

    secondary_button_link: Mapped[str] = mapped_column(
        String(250),
        default="#our-story"
    )

    badge_title: Mapped[str] = mapped_column(
        String(150),
        default="A pinch of home."
    )

    badge_subtitle: Mapped[str] = mapped_column(
        String(200),
        default="A whole lot of flavour."
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow
    )


# ---------------- RECIPE MODEL ----------------

class Recipe(Base):
    __tablename__ = "recipes"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid4
    )

    title: Mapped[str] = mapped_column(
        String(180),
        nullable=False
    )

    slug: Mapped[str] = mapped_column(
        String(200),
        unique=True,
        nullable=False,
        index=True
    )

    description: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    image_url: Mapped[str | None] = mapped_column(
        Text,
        nullable=True
    )

    category: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )

    prep_time: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False
    )

    cook_time: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False
    )

    servings: Mapped[int] = mapped_column(
        Integer,
        default=2,
        nullable=False
    )

    difficulty: Mapped[str] = mapped_column(
        String(30),
        default="Easy",
        nullable=False
    )

    ingredients: Mapped[list] = mapped_column(
        JSONB,
        default=list,
        nullable=False
    )

    instructions: Mapped[list] = mapped_column(
        JSONB,
        default=list,
        nullable=False
    )

    product_ids: Mapped[list] = mapped_column(
        JSONB,
        default=list,
        nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

    updated_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        onupdate=datetime.utcnow,
        nullable=False
    )


# ---------------- ORDER MESSAGE MODEL ----------------

class OrderMessage(Base):
    __tablename__ = "order_messages"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid4
    )

    order_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("orders.id", ondelete="CASCADE"),
        nullable=False,
        index=True
    )

    sender_type: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    sender_name: Mapped[str | None] = mapped_column(
        String(150),
        nullable=True
    )

    sender_email: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True
    )

    message: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    gmail_thread_id: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
        index=True
    )

    gmail_message_id: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True,
        unique=True
    )

    is_read: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )

    # Store message timestamps as timezone-aware UTC
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )


# ---------------- CONTACT MESSAGE MODEL ----------------

class ContactMessage(Base):
    __tablename__ = "contact_messages"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True),
        primary_key=True,
        default=uuid4
    )

    name: Mapped[str] = mapped_column(
        String(150),
        nullable=False
    )

    email: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    subject: Mapped[str] = mapped_column(
        String(200),
        nullable=False
    )

    message: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    is_read: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        nullable=False
    )

    created_at: Mapped[datetime] = mapped_column(
        DateTime,
        default=datetime.utcnow,
        nullable=False
    )

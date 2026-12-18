
## 2. `backend/app/schemas/dtos.py`


from datetime import datetime, timezone
from uuid import UUID
from zoneinfo import ZoneInfo

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    EmailStr,
    field_validator,
    model_validator,
    field_serializer,
)

from app.models.entities import (
    SpiceLevel,
    OrderStatus,
    CouponDiscountType,
    StockMovementType,
)


IST = ZoneInfo("Asia/Kolkata")


# ---------------- CATEGORY SCHEMAS ----------------

class CategoryCreate(BaseModel):
    name: str
    slug: str
    description: str | None = None
    image_url: str | None = None


class CategoryOut(CategoryCreate):
    id: UUID

    model_config = ConfigDict(from_attributes=True)


# ---------------- PRODUCT SCHEMAS ----------------

class ProductCreate(BaseModel):
    category_id: UUID | None = None
    name: str
    slug: str
    description: str | None = None
    ingredients: str | None = None
    price: float = Field(gt=0)
    mrp: float | None = None
    weight: str = "100 g"
    spice_level: SpiceLevel = SpiceLevel.MEDIUM
    stock_quantity: int = Field(default=0, ge=0)
    min_stock_level: int = Field(default=5, ge=0)
    image_url: str | None = None
    is_bestseller: bool = False
    is_active: bool = True


class ProductOut(ProductCreate):
    id: UUID
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ---------------- ORDER SCHEMAS ----------------

class OrderItemIn(BaseModel):
    product_id: UUID
    name: str
    quantity: int = Field(ge=1, le=50)
    unit_price: float = Field(gt=0)
    weight: str | None = None


class OrderCreate(BaseModel):
    customer_name: str
    phone: str
    email: EmailStr
    address: str
    city: str
    pincode: str

    items: list[OrderItemIn]
    total_amount: float

    coupon_code: str | None = None
    discount_amount: float = 0


class OrderOut(BaseModel):
    id: UUID
    customer_name: str
    phone: str
    email: str | None
    address: str
    city: str
    pincode: str
    items: list
    total_amount: float
    coupon_code: str | None = None
    status: OrderStatus
    created_at: datetime

    @field_serializer("created_at")
    def serialize_created_at(self, value: datetime) -> str:
        """
        Return order creation time in Indian Standard Time.

        Timezone-naive timestamps are assumed to represent UTC.
        Timezone-aware timestamps retain their actual instant.
        """

        if value.tzinfo is None:
            value = value.replace(tzinfo=timezone.utc)

        return value.astimezone(IST).isoformat()

    model_config = ConfigDict(from_attributes=True)


class StatusUpdate(BaseModel):
    status: OrderStatus
    admin_note: str | None = None


# ---------------- ADMIN SCHEMAS ----------------

class AdminLogin(BaseModel):
    username: str
    password: str


# ---------------- COUPON SCHEMAS ----------------

class CouponCreate(BaseModel):
    code: str = Field(min_length=3, max_length=50)
    discount_type: CouponDiscountType
    discount_value: float = Field(gt=0)
    min_order_amount: float = Field(default=0, ge=0)
    max_discount: float | None = Field(default=None, gt=0)
    usage_limit: int | None = Field(default=None, gt=0)
    expires_at: datetime
    is_active: bool = True

    @field_validator("code")
    @classmethod
    def format_code(cls, value):
        return value.strip().upper()

    @model_validator(mode="after")
    def validate_percentage(self):
        if (
            self.discount_type == CouponDiscountType.PERCENTAGE
            and self.discount_value > 100
        ):
            raise ValueError("Percentage discount cannot exceed 100")

        return self


class CouponOut(BaseModel):
    id: UUID
    code: str
    discount_type: CouponDiscountType
    discount_value: float
    min_order_amount: float
    max_discount: float | None
    usage_limit: int | None
    used_count: int
    expires_at: datetime
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CouponValidateRequest(BaseModel):
    code: str = Field(min_length=3, max_length=50)
    subtotal: float = Field(gt=0)

    @field_validator("code")
    @classmethod
    def format_code(cls, value):
        return value.strip().upper()


class CouponValidateResponse(BaseModel):
    code: str
    discount_amount: float
    final_amount: float
    message: str


# ---------------- INVENTORY SCHEMAS ----------------

class InventoryItemOut(BaseModel):
    id: UUID
    name: str
    slug: str
    image_url: str | None = None
    stock_quantity: int
    min_stock_level: int
    stock_status: str


class StockMovementCreate(BaseModel):
    movement_type: StockMovementType
    quantity: int
    note: str | None = None

    @model_validator(mode="after")
    def validate_quantity(self):
        if self.quantity == 0:
            raise ValueError("Quantity cannot be zero")

        if (
            self.movement_type != StockMovementType.ADJUSTMENT
            and self.quantity < 0
        ):
            raise ValueError(
                "Enter a positive quantity for this stock movement"
            )

        return self


class MinimumStockUpdate(BaseModel):
    min_stock_level: int = Field(ge=0)


class StockMovementOut(BaseModel):
    id: UUID
    product_id: UUID
    order_id: UUID | None = None
    movement_type: StockMovementType
    quantity: int
    stock_before: int
    stock_after: int
    note: str | None = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ---------------- RECIPE SCHEMAS ----------------

class RecipeCreate(BaseModel):
    title: str = Field(min_length=2, max_length=180)
    slug: str = Field(min_length=2, max_length=200)

    description: str | None = None
    image_url: str | None = None
    category: str | None = Field(default=None, max_length=100)

    prep_time: int = Field(default=0, ge=0)
    cook_time: int = Field(default=0, ge=0)
    servings: int = Field(default=2, ge=1)

    difficulty: str = Field(default="Easy", max_length=30)

    ingredients: list[str] = Field(default_factory=list)
    instructions: list[str] = Field(default_factory=list)
    product_ids: list[str] = Field(default_factory=list)

    is_active: bool = True

    @field_validator("title", "slug")
    @classmethod
    def strip_text(cls, value):
        return value.strip()

    @field_validator("ingredients", "instructions")
    @classmethod
    def clean_list_items(cls, values):
        return [
            value.strip()
            for value in values
            if value and value.strip()
        ]


class RecipeUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=180)
    slug: str | None = Field(default=None, min_length=2, max_length=200)

    description: str | None = None
    image_url: str | None = None
    category: str | None = Field(default=None, max_length=100)

    prep_time: int | None = Field(default=None, ge=0)
    cook_time: int | None = Field(default=None, ge=0)
    servings: int | None = Field(default=None, ge=1)

    difficulty: str | None = Field(default=None, max_length=30)

    ingredients: list[str] | None = None
    instructions: list[str] | None = None
    product_ids: list[str] | None = None

    is_active: bool | None = None

    @field_validator("title", "slug")
    @classmethod
    def strip_optional_text(cls, value):
        return value.strip() if value is not None else value

    @field_validator("ingredients", "instructions")
    @classmethod
    def clean_optional_lists(cls, values):
        if values is None:
            return values

        return [
            value.strip()
            for value in values
            if value and value.strip()
        ]


# ---------------- RECIPE RELATED PRODUCT SCHEMA ----------------

class RecipeRelatedProductOut(BaseModel):
    id: UUID
    name: str
    slug: str
    price: float
    mrp: float | None = None
    weight: str
    image_url: str | None = None

    stock_quantity: int = 0
    spice_level: SpiceLevel = SpiceLevel.MEDIUM
    is_bestseller: bool = False

    model_config = ConfigDict(from_attributes=True)


# ---------------- RECIPE OUTPUT SCHEMA ----------------

class RecipeOut(BaseModel):
    id: UUID

    title: str
    slug: str

    description: str | None = None
    image_url: str | None = None
    category: str | None = None

    prep_time: int
    cook_time: int
    servings: int
    difficulty: str

    ingredients: list[str]
    instructions: list[str]
    product_ids: list[str]

    related_products: list[RecipeRelatedProductOut] = Field(
        default_factory=list
    )

    is_active: bool

    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# ---------------- ORDER MESSAGE SCHEMAS ----------------

class OrderMessageOut(BaseModel):
    id: UUID
    order_id: UUID
    sender_type: str
    sender_name: str | None = None
    sender_email: str | None = None
    message: str
    gmail_thread_id: str | None = None
    is_read: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class AdminMessageCreate(BaseModel):
    message: str = Field(min_length=1, max_length=5000)


class IncomingCustomerMessage(BaseModel):
    order_id: UUID
    sender_email: EmailStr
    message: str = Field(min_length=1, max_length=5000)
    gmail_thread_id: str | None = None
    gmail_message_id: str


# ---------------- CONTACT MESSAGE SCHEMAS ----------------

class ContactMessageCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    email: str = ""
    subject: str = ""
    message: str = Field(min_length=2, max_length=5000)


class ContactMessageOut(BaseModel):
    id: UUID
    name: str
    email: str
    subject: str
    message: str
    is_read: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
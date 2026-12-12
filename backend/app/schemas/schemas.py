from datetime import datetime
from decimal import Decimal
from typing import Any, List, Literal, Optional
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


# ============================================================================
# Auth & User Schemas
# ============================================================================

class UserRegister(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=120)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)
    phone: Optional[str] = Field(default=None, max_length=30)

    @field_validator("full_name")
    @classmethod
    def clean_name(cls, v: str) -> str:
        cleaned = v.strip()
        if len(cleaned) < 2:
            raise ValueError("Full name must be at least 2 characters")
        return cleaned


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=1, max_length=128)


class UserProfileUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    phone: Optional[str] = Field(default=None, max_length=30)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    phone: Optional[str] = None
    is_active: bool
    created_at: datetime


class AdminResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    full_name: str
    email: EmailStr
    role: str
    is_active: bool
    created_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: Literal["user", "admin"]
    user: Optional[UserResponse] = None
    admin: Optional[AdminResponse] = None


# ============================================================================
# Address Schemas
# ============================================================================

class AddressBase(BaseModel):
    recipient_name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=5, max_length=30)
    address_line1: str = Field(..., min_length=4, max_length=255)
    address_line2: Optional[str] = Field(default=None, max_length=255)
    city: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)
    postal_code: str = Field(..., min_length=3, max_length=30)
    country: str = Field(default="United States", min_length=2, max_length=100)
    is_default: bool = False


class AddressCreate(AddressBase):
    pass


class AddressResponse(AddressBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    created_at: datetime


# ============================================================================
# Category Schemas
# ============================================================================

class CategoryBase(BaseModel):
    name: str = Field(..., min_length=2, max_length=100)
    slug: Optional[str] = Field(default=None, max_length=120)
    description: Optional[str] = None
    image_url: Optional[str] = Field(default=None, max_length=500)


class CategoryCreate(CategoryBase):
    pass


class CategoryUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2, max_length=100)
    slug: Optional[str] = Field(default=None, max_length=120)
    description: Optional[str] = None
    image_url: Optional[str] = Field(default=None, max_length=500)


class CategoryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    slug: str
    description: Optional[str] = None
    image_url: Optional[str] = None
    product_count: int = 0
    created_at: datetime


# ============================================================================
# Product Schemas
# ============================================================================

class ColorOption(BaseModel):
    name: str
    hex: str


class ProductBase(BaseModel):
    category_id: int = Field(..., gt=0)
    name: str = Field(..., min_length=2, max_length=200)
    slug: Optional[str] = Field(default=None, max_length=220)
    sku: str = Field(..., min_length=2, max_length=80)
    short_description: Optional[str] = Field(default=None, max_length=350)
    description: str = Field(..., min_length=10)
    price: Decimal = Field(..., ge=0)
    discount_price: Optional[Decimal] = Field(default=None, ge=0)
    stock_quantity: int = Field(default=0, ge=0)
    sizes: Optional[List[str]] = None
    colors: Optional[List[Any]] = None
    image_url: str = Field(..., min_length=1, max_length=500)
    gallery_images: Optional[List[str]] = None
    rating: Decimal = Field(default=Decimal("4.7"), ge=0, le=5)
    review_count: int = Field(default=0, ge=0)
    popularity_score: int = Field(default=50, ge=0)
    is_featured: bool = False
    is_new_arrival: bool = False
    is_best_seller: bool = False
    is_active: bool = True

    @field_validator("discount_price")
    @classmethod
    def validate_discount(cls, v: Optional[Decimal], info) -> Optional[Decimal]:
        price = info.data.get("price")
        if v is not None and price is not None and v > price:
            raise ValueError("Discount price cannot exceed regular price")
        return v


class ProductCreate(ProductBase):
    pass


class ProductUpdate(BaseModel):
    category_id: Optional[int] = Field(default=None, gt=0)
    name: Optional[str] = Field(default=None, min_length=2, max_length=200)
    slug: Optional[str] = Field(default=None, max_length=220)
    sku: Optional[str] = Field(default=None, min_length=2, max_length=80)
    short_description: Optional[str] = Field(default=None, max_length=350)
    description: Optional[str] = Field(default=None, min_length=10)
    price: Optional[Decimal] = Field(default=None, ge=0)
    discount_price: Optional[Decimal] = Field(default=None, ge=0)
    stock_quantity: Optional[int] = Field(default=None, ge=0)
    sizes: Optional[List[str]] = None
    colors: Optional[List[Any]] = None
    image_url: Optional[str] = Field(default=None, min_length=1, max_length=500)
    gallery_images: Optional[List[str]] = None
    rating: Optional[Decimal] = Field(default=None, ge=0, le=5)
    review_count: Optional[int] = Field(default=None, ge=0)
    popularity_score: Optional[int] = Field(default=None, ge=0)
    is_featured: Optional[bool] = None
    is_new_arrival: Optional[bool] = None
    is_best_seller: Optional[bool] = None
    is_active: Optional[bool] = None


class ProductResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    category_id: int
    category_name: Optional[str] = None
    category_slug: Optional[str] = None
    name: str
    slug: str
    sku: str
    short_description: Optional[str] = None
    description: str
    price: Decimal
    discount_price: Optional[Decimal] = None
    effective_price: Decimal
    stock_quantity: int
    sizes: Optional[List[str]] = None
    colors: Optional[List[Any]] = None
    image_url: str
    gallery_images: Optional[List[str]] = None
    rating: Decimal
    review_count: int
    popularity_score: int
    is_featured: bool
    is_new_arrival: bool
    is_best_seller: bool
    is_active: bool
    created_at: datetime


class ProductListResponse(BaseModel):
    items: List[ProductResponse]
    total: int
    page: int
    limit: int
    total_pages: int


class ProductDetailResponse(BaseModel):
    product: ProductResponse
    related_products: List[ProductResponse]


# ============================================================================
# Cart Schemas
# ============================================================================

class CartItemAdd(BaseModel):
    product_id: int = Field(..., gt=0)
    quantity: int = Field(default=1, ge=1, le=50)
    selected_size: str = Field(default="", max_length=40)
    selected_color: str = Field(default="", max_length=60)


class CartItemUpdate(BaseModel):
    quantity: int = Field(..., ge=1, le=50)


class CartItemResponse(BaseModel):
    id: int
    product_id: int
    product_name: str
    product_slug: str
    product_image: str
    unit_price: Decimal
    original_price: Decimal
    quantity: int
    selected_size: str
    selected_color: str
    stock_quantity: int
    line_total: Decimal


class CartResponse(BaseModel):
    id: int
    items: List[CartItemResponse]
    item_count: int
    subtotal: Decimal
    estimated_shipping: Decimal
    estimated_tax: Decimal
    total: Decimal


# ============================================================================
# Order & Checkout Schemas
# ============================================================================

class ShippingDetailsInput(BaseModel):
    recipient_name: str = Field(..., min_length=2, max_length=120)
    phone: str = Field(..., min_length=5, max_length=30)
    address_line1: str = Field(..., min_length=4, max_length=255)
    address_line2: Optional[str] = Field(default=None, max_length=255)
    city: str = Field(..., min_length=2, max_length=100)
    state: str = Field(..., min_length=2, max_length=100)
    postal_code: str = Field(..., min_length=3, max_length=30)
    country: str = Field(default="United States", min_length=2, max_length=100)


class CheckoutRequest(BaseModel):
    address_id: Optional[int] = Field(default=None, gt=0)
    shipping_details: Optional[ShippingDetailsInput] = None
    save_address: bool = True
    payment_method: Literal["card", "upi", "net_banking", "cod"]
    notes: Optional[str] = Field(default=None, max_length=500)


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    product_id: Optional[int] = None
    product_name: str
    product_image: Optional[str] = None
    unit_price: Decimal
    quantity: int
    selected_size: Optional[str] = None
    selected_color: Optional[str] = None
    line_total: Decimal


class PaymentResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    payment_method: str
    payment_status: str
    amount: Decimal
    transaction_reference: str
    paid_at: Optional[datetime] = None


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    order_number: str
    user_id: int
    customer_name: Optional[str] = None
    customer_email: Optional[str] = None
    shipping_snapshot: dict
    subtotal: Decimal
    shipping_fee: Decimal
    tax_amount: Decimal
    total_amount: Decimal
    status: str
    notes: Optional[str] = None
    created_at: datetime
    items: List[OrderItemResponse]
    payment: Optional[PaymentResponse] = None


class AdminOrderStatusUpdate(BaseModel):
    status: Literal["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"]


class AdminCustomerResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    phone: Optional[str] = None
    is_active: bool
    order_count: int
    total_spent: Decimal
    created_at: datetime


class SalesOverviewResponse(BaseModel):
    total_revenue: Decimal
    total_orders: int
    total_customers: int
    total_products: int
    pending_orders: int
    low_stock_products: int
    orders_by_status: dict
    recent_orders: List[OrderResponse]


class NewsletterRequest(BaseModel):
    email: EmailStr

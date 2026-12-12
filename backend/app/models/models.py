from datetime import datetime
from decimal import Decimal
from sqlalchemy import (
    BigInteger,
    Boolean,
    CheckConstraint,
    Column,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    JSON,
    Numeric,
    String,
    Text,
    UniqueConstraint,
    func,
)
from sqlalchemy.orm import relationship
from app.database.session import Base

IDType = BigInteger().with_variant(Integer, "sqlite")


class User(Base):
    __tablename__ = "users"

    id = Column(IDType, primary_key=True, autoincrement=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(190), nullable=False, unique=True, index=True)
    password_hash = Column(String(255), nullable=False)
    phone = Column(String(30), nullable=True)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(DateTime, nullable=False, server_default=func.now(), onupdate=func.now())

    addresses = relationship("Address", back_populates="user", cascade="all, delete-orphan")
    cart = relationship("Cart", back_populates="user", uselist=False, cascade="all, delete-orphan")
    orders = relationship("Order", back_populates="user")
    payments = relationship("Payment", back_populates="user")


class Admin(Base):
    __tablename__ = "admins"

    id = Column(IDType, primary_key=True, autoincrement=True)
    full_name = Column(String(120), nullable=False)
    email = Column(String(190), nullable=False, unique=True, index=True)
    password_hash = Column(String(255), nullable=False)
    role = Column(String(50), nullable=False, default="super_admin")
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(DateTime, nullable=False, server_default=func.now(), onupdate=func.now())


class Category(Base):
    __tablename__ = "categories"

    id = Column(IDType, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False, unique=True)
    slug = Column(String(120), nullable=False, unique=True, index=True)
    description = Column(Text, nullable=True)
    image_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(DateTime, nullable=False, server_default=func.now(), onupdate=func.now())

    products = relationship("Product", back_populates="category")


class Product(Base):
    __tablename__ = "products"
    __table_args__ = (
        CheckConstraint("price >= 0", name="chk_products_price"),
        CheckConstraint("stock_quantity >= 0", name="chk_products_stock"),
    )

    id = Column(IDType, primary_key=True, autoincrement=True)
    category_id = Column(IDType, ForeignKey("categories.id", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False, index=True)
    name = Column(String(200), nullable=False)
    slug = Column(String(220), nullable=False, unique=True, index=True)
    sku = Column(String(80), nullable=False, unique=True)
    short_description = Column(String(350), nullable=True)
    description = Column(Text, nullable=False)
    price = Column(Numeric(10, 2), nullable=False)
    discount_price = Column(Numeric(10, 2), nullable=True)
    stock_quantity = Column(Integer, nullable=False, default=0)
    sizes = Column(JSON, nullable=True)
    colors = Column(JSON, nullable=True)
    image_url = Column(String(500), nullable=False)
    gallery_images = Column(JSON, nullable=True)
    rating = Column(Numeric(3, 2), nullable=False, default=Decimal("4.50"))
    review_count = Column(Integer, nullable=False, default=0)
    popularity_score = Column(Integer, nullable=False, default=0)
    is_featured = Column(Boolean, nullable=False, default=False)
    is_new_arrival = Column(Boolean, nullable=False, default=False)
    is_best_seller = Column(Boolean, nullable=False, default=False)
    is_active = Column(Boolean, nullable=False, default=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(DateTime, nullable=False, server_default=func.now(), onupdate=func.now())

    category = relationship("Category", back_populates="products")
    cart_items = relationship("CartItem", back_populates="product", cascade="all, delete-orphan")
    order_items = relationship("OrderItem", back_populates="product")

    @property
    def effective_price(self) -> Decimal:
        if self.discount_price is not None and self.discount_price < self.price:
            return self.discount_price
        return self.price


class Address(Base):
    __tablename__ = "addresses"

    id = Column(IDType, primary_key=True, autoincrement=True)
    user_id = Column(IDType, ForeignKey("users.id", onupdate="CASCADE", ondelete="CASCADE"), nullable=False, index=True)
    recipient_name = Column(String(120), nullable=False)
    phone = Column(String(30), nullable=False)
    address_line1 = Column(String(255), nullable=False)
    address_line2 = Column(String(255), nullable=True)
    city = Column(String(100), nullable=False)
    state = Column(String(100), nullable=False)
    postal_code = Column(String(30), nullable=False)
    country = Column(String(100), nullable=False, default="United States")
    is_default = Column(Boolean, nullable=False, default=False)
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(DateTime, nullable=False, server_default=func.now(), onupdate=func.now())

    user = relationship("User", back_populates="addresses")


class Cart(Base):
    __tablename__ = "cart"

    id = Column(IDType, primary_key=True, autoincrement=True)
    user_id = Column(IDType, ForeignKey("users.id", onupdate="CASCADE", ondelete="CASCADE"), nullable=False, unique=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(DateTime, nullable=False, server_default=func.now(), onupdate=func.now())

    user = relationship("User", back_populates="cart")
    items = relationship("CartItem", back_populates="cart", cascade="all, delete-orphan", order_by="CartItem.id")


class CartItem(Base):
    __tablename__ = "cart_items"
    __table_args__ = (
        UniqueConstraint("cart_id", "product_id", "selected_size", "selected_color", name="uq_cart_product_variant"),
        CheckConstraint("quantity > 0", name="chk_cart_items_quantity"),
    )

    id = Column(IDType, primary_key=True, autoincrement=True)
    cart_id = Column(IDType, ForeignKey("cart.id", onupdate="CASCADE", ondelete="CASCADE"), nullable=False, index=True)
    product_id = Column(IDType, ForeignKey("products.id", onupdate="CASCADE", ondelete="CASCADE"), nullable=False)
    quantity = Column(Integer, nullable=False, default=1)
    selected_size = Column(String(40), nullable=False, default="")
    selected_color = Column(String(60), nullable=False, default="")
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(DateTime, nullable=False, server_default=func.now(), onupdate=func.now())

    cart = relationship("Cart", back_populates="items")
    product = relationship("Product", back_populates="cart_items")


class Order(Base):
    __tablename__ = "orders"

    id = Column(IDType, primary_key=True, autoincrement=True)
    order_number = Column(String(40), nullable=False, unique=True, index=True)
    user_id = Column(IDType, ForeignKey("users.id", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False, index=True)
    address_id = Column(IDType, ForeignKey("addresses.id", onupdate="CASCADE", ondelete="SET NULL"), nullable=True)
    shipping_snapshot = Column(JSON, nullable=False)
    subtotal = Column(Numeric(10, 2), nullable=False)
    shipping_fee = Column(Numeric(10, 2), nullable=False, default=Decimal("0.00"))
    tax_amount = Column(Numeric(10, 2), nullable=False, default=Decimal("0.00"))
    total_amount = Column(Numeric(10, 2), nullable=False)
    status = Column(
        Enum("pending", "confirmed", "processing", "shipped", "delivered", "cancelled", name="order_status_enum"),
        nullable=False,
        default="pending",
    )
    notes = Column(Text, nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(DateTime, nullable=False, server_default=func.now(), onupdate=func.now())

    user = relationship("User", back_populates="orders")
    items = relationship("OrderItem", back_populates="order", cascade="all, delete-orphan")
    payment = relationship("Payment", back_populates="order", uselist=False, cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"

    id = Column(IDType, primary_key=True, autoincrement=True)
    order_id = Column(IDType, ForeignKey("orders.id", onupdate="CASCADE", ondelete="CASCADE"), nullable=False, index=True)
    product_id = Column(IDType, ForeignKey("products.id", onupdate="CASCADE", ondelete="SET NULL"), nullable=True)
    product_name = Column(String(200), nullable=False)
    product_image = Column(String(500), nullable=True)
    unit_price = Column(Numeric(10, 2), nullable=False)
    quantity = Column(Integer, nullable=False)
    selected_size = Column(String(40), nullable=True)
    selected_color = Column(String(60), nullable=True)
    line_total = Column(Numeric(10, 2), nullable=False)

    order = relationship("Order", back_populates="items")
    product = relationship("Product", back_populates="order_items")


class Payment(Base):
    __tablename__ = "payments"

    id = Column(IDType, primary_key=True, autoincrement=True)
    order_id = Column(IDType, ForeignKey("orders.id", onupdate="CASCADE", ondelete="CASCADE"), nullable=False, unique=True)
    user_id = Column(IDType, ForeignKey("users.id", onupdate="CASCADE", ondelete="RESTRICT"), nullable=False, index=True)
    payment_method = Column(
        Enum("card", "upi", "net_banking", "cod", name="payment_method_enum"),
        nullable=False,
    )
    payment_status = Column(
        Enum("pending", "paid", "failed", "refunded", name="payment_status_enum"),
        nullable=False,
        default="pending",
    )
    amount = Column(Numeric(10, 2), nullable=False)
    transaction_reference = Column(String(120), nullable=False, unique=True)
    paid_at = Column(DateTime, nullable=True)
    created_at = Column(DateTime, nullable=False, server_default=func.now())
    updated_at = Column(DateTime, nullable=False, server_default=func.now(), onupdate=func.now())

    order = relationship("Order", back_populates="payment")
    user = relationship("User", back_populates="payments")


class NewsletterSubscriber(Base):
    __tablename__ = "newsletter_subscribers"

    id = Column(IDType, primary_key=True, autoincrement=True)
    email = Column(String(190), nullable=False, unique=True)
    subscribed_at = Column(DateTime, nullable=False, server_default=func.now())

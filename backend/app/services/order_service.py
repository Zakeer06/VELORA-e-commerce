from datetime import datetime, timezone
from decimal import Decimal, ROUND_HALF_UP
import re
import uuid
from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.models.models import Address, Cart, CartItem, Order, OrderItem, Payment, Product, User
from app.schemas.schemas import CheckoutRequest


FREE_SHIPPING_THRESHOLD = Decimal("250.00")
STANDARD_SHIPPING_FEE = Decimal("15.00")
TAX_RATE = Decimal("0.08")


def slugify(text: str) -> str:
    value = re.sub(r"[^a-zA-Z0-9\s-]", "", text).strip().lower()
    return re.sub(r"[\s_-]+", "-", value)


def quantize_money(amount: Decimal) -> Decimal:
    return amount.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)


def compute_cart_totals(subtotal: Decimal) -> tuple[Decimal, Decimal, Decimal]:
    if subtotal <= Decimal("0.00"):
        return Decimal("0.00"), Decimal("0.00"), Decimal("0.00")
    shipping = Decimal("0.00") if subtotal >= FREE_SHIPPING_THRESHOLD else STANDARD_SHIPPING_FEE
    tax = quantize_money(subtotal * TAX_RATE)
    total = quantize_money(subtotal + shipping + tax)
    return shipping, tax, total


def get_or_create_user_cart(db: Session, user_id: int) -> Cart:
    cart = (
        db.query(Cart)
        .options(joinedload(Cart.items).joinedload(CartItem.product))
        .filter(Cart.user_id == user_id)
        .first()
    )
    if not cart:
        cart = Cart(user_id=user_id)
        db.add(cart)
        db.commit()
        db.refresh(cart)
    return cart


def place_order_for_user(db: Session, user: User, payload: CheckoutRequest) -> Order:
    cart = (
        db.query(Cart)
        .options(joinedload(Cart.items).joinedload(CartItem.product))
        .filter(Cart.user_id == user.id)
        .first()
    )
    if not cart or not cart.items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Your shopping bag is empty. Add items before checking out.",
        )

    # Resolve shipping address
    address_record: Address | None = None
    if payload.address_id is not None:
        address_record = (
            db.query(Address)
            .filter(Address.id == payload.address_id, Address.user_id == user.id)
            .first()
        )
        if not address_record:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Selected shipping address not found")
        shipping_snapshot = {
            "recipient_name": address_record.recipient_name,
            "phone": address_record.phone,
            "address_line1": address_record.address_line1,
            "address_line2": address_record.address_line2,
            "city": address_record.city,
            "state": address_record.state,
            "postal_code": address_record.postal_code,
            "country": address_record.country,
        }
    elif payload.shipping_details is not None:
        sd = payload.shipping_details
        shipping_snapshot = sd.model_dump()
        if payload.save_address:
            has_existing = db.query(Address).filter(Address.user_id == user.id).count() > 0
            address_record = Address(
                user_id=user.id,
                recipient_name=sd.recipient_name,
                phone=sd.phone,
                address_line1=sd.address_line1,
                address_line2=sd.address_line2,
                city=sd.city,
                state=sd.state,
                postal_code=sd.postal_code,
                country=sd.country,
                is_default=not has_existing,
            )
            db.add(address_record)
            db.flush()
    else:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please provide a shipping address or select a saved address.",
        )

    subtotal = Decimal("0.00")
    order_items_to_create: list[OrderItem] = []

    for cart_item in cart.items:
        product = db.query(Product).filter(Product.id == cart_item.product_id).with_for_update().first()
        if not product or not product.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Product '{cart_item.product.name if cart_item.product else cart_item.product_id}' is no longer available.",
            )
        if product.stock_quantity < cart_item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for '{product.name}'. Only {product.stock_quantity} left.",
            )

        unit_price = quantize_money(Decimal(product.effective_price))
        line_total = quantize_money(unit_price * cart_item.quantity)
        subtotal += line_total

        product.stock_quantity -= cart_item.quantity
        product.popularity_score += cart_item.quantity * 2

        order_items_to_create.append(
            OrderItem(
                product_id=product.id,
                product_name=product.name,
                product_image=product.image_url,
                unit_price=unit_price,
                quantity=cart_item.quantity,
                selected_size=cart_item.selected_size or None,
                selected_color=cart_item.selected_color or None,
                line_total=line_total,
            )
        )

    shipping_fee, tax_amount, total_amount = compute_cart_totals(subtotal)
    order_number = f"VLR-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{uuid.uuid4().hex[:6].upper()}"

    is_cod = payload.payment_method == "cod"
    order_status = "pending" if is_cod else "confirmed"
    payment_status = "pending" if is_cod else "paid"
    paid_at = None if is_cod else datetime.now(timezone.utc)

    order = Order(
        order_number=order_number,
        user_id=user.id,
        address_id=address_record.id if address_record else None,
        shipping_snapshot=shipping_snapshot,
        subtotal=subtotal,
        shipping_fee=shipping_fee,
        tax_amount=tax_amount,
        total_amount=total_amount,
        status=order_status,
        notes=payload.notes,
    )
    db.add(order)
    db.flush()

    for oi in order_items_to_create:
        oi.order_id = order.id
        db.add(oi)

    payment = Payment(
        order_id=order.id,
        user_id=user.id,
        payment_method=payload.payment_method,
        payment_status=payment_status,
        amount=total_amount,
        transaction_reference=f"TXN-{uuid.uuid4().hex[:12].upper()}",
        paid_at=paid_at,
    )
    db.add(payment)

    # Clear user's cart
    db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()
    db.commit()

    return (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payment), joinedload(Order.user))
        .filter(Order.id == order.id)
        .first()
    )

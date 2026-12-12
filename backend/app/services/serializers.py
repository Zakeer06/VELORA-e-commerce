from decimal import Decimal
import json
from app.models.models import Cart, Category, Order, Product
from app.schemas.schemas import (
    CartItemResponse,
    CartResponse,
    CategoryResponse,
    OrderResponse,
    ProductResponse,
)
from app.services.order_service import compute_cart_totals, quantize_money


def _ensure_list(val):
    if val is None:
        return None
    if isinstance(val, list):
        return val
    if isinstance(val, str):
        try:
            parsed = json.loads(val)
            return parsed if isinstance(parsed, list) else None
        except Exception:
            return None
    return None


def serialize_product(product: Product) -> ProductResponse:
    return ProductResponse(
        id=product.id,
        category_id=product.category_id,
        category_name=product.category.name if product.category else None,
        category_slug=product.category.slug if product.category else None,
        name=product.name,
        slug=product.slug,
        sku=product.sku,
        short_description=product.short_description,
        description=product.description,
        price=product.price,
        discount_price=product.discount_price,
        effective_price=product.effective_price,
        stock_quantity=product.stock_quantity,
        sizes=_ensure_list(product.sizes),
        colors=_ensure_list(product.colors),
        image_url=product.image_url,
        gallery_images=_ensure_list(product.gallery_images),
        rating=product.rating if product.rating is not None else Decimal("4.50"),
        review_count=product.review_count or 0,
        popularity_score=product.popularity_score or 0,
        is_featured=bool(product.is_featured),
        is_new_arrival=bool(product.is_new_arrival),
        is_best_seller=bool(product.is_best_seller),
        is_active=bool(product.is_active),
        created_at=product.created_at,
    )


def serialize_category(category: Category, product_count: int = 0) -> CategoryResponse:
    return CategoryResponse(
        id=category.id,
        name=category.name,
        slug=category.slug,
        description=category.description,
        image_url=category.image_url,
        product_count=product_count,
        created_at=category.created_at,
    )


def serialize_cart(cart: Cart) -> CartResponse:
    serialized_items: list[CartItemResponse] = []
    subtotal = Decimal("0.00")
    item_count = 0

    for item in cart.items:
        product = item.product
        if not product or not product.is_active:
            continue
        unit_price = quantize_money(Decimal(product.effective_price))
        line_total = quantize_money(unit_price * item.quantity)
        subtotal += line_total
        item_count += item.quantity
        serialized_items.append(
            CartItemResponse(
                id=item.id,
                product_id=product.id,
                product_name=product.name,
                product_slug=product.slug,
                product_image=product.image_url,
                unit_price=unit_price,
                original_price=quantize_money(Decimal(product.price)),
                quantity=item.quantity,
                selected_size=item.selected_size,
                selected_color=item.selected_color,
                stock_quantity=product.stock_quantity,
                line_total=line_total,
            )
        )

    shipping, tax, total = compute_cart_totals(subtotal)
    return CartResponse(
        id=cart.id,
        items=serialized_items,
        item_count=item_count,
        subtotal=quantize_money(subtotal),
        estimated_shipping=shipping,
        estimated_tax=tax,
        total=total,
    )


def serialize_order(order: Order) -> OrderResponse:
    return OrderResponse(
        id=order.id,
        order_number=order.order_number,
        user_id=order.user_id,
        customer_name=order.user.full_name if order.user else None,
        customer_email=order.user.email if order.user else None,
        shipping_snapshot=order.shipping_snapshot,
        subtotal=order.subtotal,
        shipping_fee=order.shipping_fee,
        tax_amount=order.tax_amount,
        total_amount=order.total_amount,
        status=order.status,
        notes=order.notes,
        created_at=order.created_at,
        items=list(order.items),
        payment=order.payment,
    )

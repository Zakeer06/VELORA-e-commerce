from datetime import datetime, timezone
from decimal import Decimal
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func
from sqlalchemy.orm import Session, joinedload
from app.database.session import get_db
from app.models.models import Admin, Category, Order, Product, User
from app.schemas.schemas import (
    AdminCustomerResponse,
    AdminOrderStatusUpdate,
    CategoryCreate,
    CategoryResponse,
    CategoryUpdate,
    OrderResponse,
    ProductCreate,
    ProductResponse,
    ProductUpdate,
    SalesOverviewResponse,
)
from app.services.order_service import slugify
from app.services.security import get_current_admin
from app.services.serializers import serialize_category, serialize_order, serialize_product

router = APIRouter(prefix="/admin", tags=["Admin Operations"])


@router.get("/overview", response_model=SalesOverviewResponse)
def get_sales_overview(
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    total_revenue = (
        db.query(func.coalesce(func.sum(Order.total_amount), 0))
        .filter(Order.status != "cancelled")
        .scalar()
    )
    total_orders = db.query(func.count(Order.id)).scalar() or 0
    total_customers = db.query(func.count(User.id)).scalar() or 0
    total_products = db.query(func.count(Product.id)).scalar() or 0
    pending_orders = db.query(func.count(Order.id)).filter(Order.status == "pending").scalar() or 0
    low_stock_products = db.query(func.count(Product.id)).filter(Product.stock_quantity <= 5).scalar() or 0

    status_rows = (
        db.query(Order.status, func.count(Order.id))
        .group_by(Order.status)
        .all()
    )
    orders_by_status = {status_name: count for status_name, count in status_rows}

    recent_orders = (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payment), joinedload(Order.user))
        .order_by(Order.created_at.desc(), Order.id.desc())
        .limit(6)
        .all()
    )

    return SalesOverviewResponse(
        total_revenue=Decimal(str(total_revenue or 0)),
        total_orders=total_orders,
        total_customers=total_customers,
        total_products=total_products,
        pending_orders=pending_orders,
        low_stock_products=low_stock_products,
        orders_by_status=orders_by_status,
        recent_orders=[serialize_order(o) for o in recent_orders],
    )


# ============================================================================
# Products CRUD
# ============================================================================

@router.get("/products", response_model=List[ProductResponse])
def admin_list_products(
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    products = (
        db.query(Product)
        .options(joinedload(Product.category))
        .order_by(Product.created_at.desc(), Product.id.desc())
        .all()
    )
    return [serialize_product(p) for p in products]


@router.post("/products", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
def admin_create_product(
    payload: ProductCreate,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    category = db.query(Category).filter(Category.id == payload.category_id).first()
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    slug = slugify(payload.slug or payload.name)
    if db.query(Product).filter(Product.slug == slug).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="A product with this slug already exists")
    if db.query(Product).filter(Product.sku == payload.sku.strip()).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="A product with this SKU already exists")

    data = payload.model_dump()
    data["slug"] = slug
    data["sku"] = payload.sku.strip()

    product = Product(**data)
    db.add(product)
    db.commit()
    db.refresh(product)
    product = db.query(Product).options(joinedload(Product.category)).filter(Product.id == product.id).first()
    return serialize_product(product)


@router.put("/products/{product_id}", response_model=ProductResponse)
def admin_update_product(
    product_id: int,
    payload: ProductUpdate,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    updates = payload.model_dump(exclude_unset=True)
    if "category_id" in updates:
        if not db.query(Category).filter(Category.id == updates["category_id"]).first():
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    if "slug" in updates and updates["slug"]:
        updates["slug"] = slugify(updates["slug"])
        conflict = db.query(Product).filter(Product.slug == updates["slug"], Product.id != product_id).first()
        if conflict:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Slug already in use")

    if "sku" in updates and updates["sku"]:
        updates["sku"] = updates["sku"].strip()
        conflict = db.query(Product).filter(Product.sku == updates["sku"], Product.id != product_id).first()
        if conflict:
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="SKU already in use")

    effective_reg_price = updates.get("price", product.price)
    effective_disc_price = updates.get("discount_price", product.discount_price)
    if effective_disc_price is not None and effective_disc_price > effective_reg_price:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Discount price cannot exceed regular price")

    for key, value in updates.items():
        setattr(product, key, value)

    db.commit()
    product = db.query(Product).options(joinedload(Product.category)).filter(Product.id == product_id).first()
    return serialize_product(product)


@router.delete("/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_product(
    product_id: int,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")
    db.delete(product)
    db.commit()
    return None


# ============================================================================
# Categories CRUD
# ============================================================================

@router.get("/categories", response_model=List[CategoryResponse])
def admin_list_categories(
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(Category, func.count(Product.id).label("product_count"))
        .outerjoin(Product, Product.category_id == Category.id)
        .group_by(Category.id)
        .order_by(Category.id.asc())
        .all()
    )
    return [serialize_category(cat, count) for cat, count in rows]


@router.post("/categories", response_model=CategoryResponse, status_code=status.HTTP_201_CREATED)
def admin_create_category(
    payload: CategoryCreate,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    name = payload.name.strip()
    slug = slugify(payload.slug or name)
    if db.query(Category).filter((Category.name == name) | (Category.slug == slug)).first():
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Category with this name or slug already exists")

    cat = Category(
        name=name,
        slug=slug,
        description=payload.description,
        image_url=payload.image_url,
    )
    db.add(cat)
    db.commit()
    db.refresh(cat)
    return serialize_category(cat, 0)


@router.put("/categories/{category_id}", response_model=CategoryResponse)
def admin_update_category(
    category_id: int,
    payload: CategoryUpdate,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")

    updates = payload.model_dump(exclude_unset=True)
    if "name" in updates and updates["name"]:
        updates["name"] = updates["name"].strip()
        if db.query(Category).filter(Category.name == updates["name"], Category.id != category_id).first():
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Category name already exists")
    if "slug" in updates and updates["slug"]:
        updates["slug"] = slugify(updates["slug"])
        if db.query(Category).filter(Category.slug == updates["slug"], Category.id != category_id).first():
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Category slug already exists")

    for k, v in updates.items():
        setattr(cat, k, v)
    db.commit()
    db.refresh(cat)
    count = db.query(func.count(Product.id)).filter(Product.category_id == category_id).scalar() or 0
    return serialize_category(cat, count)


@router.delete("/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def admin_delete_category(
    category_id: int,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    cat = db.query(Category).filter(Category.id == category_id).first()
    if not cat:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    product_count = db.query(func.count(Product.id)).filter(Product.category_id == category_id).scalar() or 0
    if product_count > 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot delete category with {product_count} assigned product(s). Reassign or remove them first.",
        )
    db.delete(cat)
    db.commit()
    return None


# ============================================================================
# Customers & Orders Management
# ============================================================================

@router.get("/customers", response_model=List[AdminCustomerResponse])
def admin_list_customers(
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    rows = (
        db.query(
            User,
            func.count(Order.id).label("order_count"),
            func.coalesce(func.sum(Order.total_amount), 0).label("total_spent"),
        )
        .outerjoin(Order, (Order.user_id == User.id) & (Order.status != "cancelled"))
        .group_by(User.id)
        .order_by(User.created_at.desc())
        .all()
    )
    return [
        AdminCustomerResponse(
            id=user.id,
            full_name=user.full_name,
            email=user.email,
            phone=user.phone,
            is_active=user.is_active,
            order_count=order_count,
            total_spent=Decimal(str(total_spent or 0)),
            created_at=user.created_at,
        )
        for user, order_count, total_spent in rows
    ]


@router.get("/orders", response_model=List[OrderResponse])
def admin_list_orders(
    status_filter: Optional[str] = Query(default=None, alias="status"),
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    query = (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payment), joinedload(Order.user))
        .order_by(Order.created_at.desc(), Order.id.desc())
    )
    if status_filter:
        query = query.filter(Order.status == status_filter)
    return [serialize_order(o) for o in query.all()]


@router.put("/orders/{order_id}/status", response_model=OrderResponse)
def admin_update_order_status(
    order_id: int,
    payload: AdminOrderStatusUpdate,
    _: Admin = Depends(get_current_admin),
    db: Session = Depends(get_db),
):
    order = (
        db.query(Order)
        .options(joinedload(Order.items), joinedload(Order.payment), joinedload(Order.user))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Order not found")

    prev_status = order.status
    new_status = payload.status

    if prev_status != "cancelled" and new_status == "cancelled":
        for item in order.items:
            if item.product_id:
                product = db.query(Product).filter(Product.id == item.product_id).first()
                if product:
                    product.stock_quantity += item.quantity
        if order.payment and order.payment.payment_status == "paid":
            order.payment.payment_status = "refunded"

    if new_status == "delivered" and order.payment and order.payment.payment_status == "pending":
        order.payment.payment_status = "paid"
        order.payment.paid_at = datetime.now(timezone.utc)

    order.status = new_status
    db.commit()
    db.refresh(order)
    return serialize_order(order)

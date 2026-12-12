import math
from decimal import Decimal
from typing import Literal, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import case, or_
from sqlalchemy.orm import Session, joinedload
from app.database.session import get_db
from app.models.models import Category, Product
from app.schemas.schemas import ProductDetailResponse, ProductListResponse
from app.services.serializers import serialize_product

router = APIRouter(prefix="/products", tags=["Products"])


@router.get("", response_model=ProductListResponse)
def list_products(
    search: Optional[str] = Query(default=None, max_length=120),
    category: Optional[str] = Query(default=None, max_length=120),
    min_price: Optional[Decimal] = Query(default=None, ge=0),
    max_price: Optional[Decimal] = Query(default=None, ge=0),
    featured: Optional[bool] = Query(default=None),
    new_arrival: Optional[bool] = Query(default=None),
    best_seller: Optional[bool] = Query(default=None),
    in_stock: Optional[bool] = Query(default=None),
    sort_by: Literal["popular", "price_asc", "price_desc", "newest", "rating"] = Query(default="popular"),
    page: int = Query(default=1, ge=1),
    limit: int = Query(default=48, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(Product.is_active.is_(True))
    )

    if search and search.strip():
        term = f"%{search.strip()}%"
        query = query.filter(
            or_(
                Product.name.ilike(term),
                Product.short_description.ilike(term),
                Product.description.ilike(term),
                Product.sku.ilike(term),
            )
        )

    if category and category.strip():
        cat_val = category.strip()
        if cat_val.isdigit():
            query = query.filter(Product.category_id == int(cat_val))
        else:
            query = query.filter(Product.category.has(Category.slug == cat_val))

    effective_expr = case(
        (
            (Product.discount_price.isnot(None)) & (Product.discount_price < Product.price),
            Product.discount_price,
        ),
        else_=Product.price,
    )

    if min_price is not None:
        query = query.filter(effective_expr >= min_price)
    if max_price is not None:
        query = query.filter(effective_expr <= max_price)
    if featured is not None:
        query = query.filter(Product.is_featured.is_(featured))
    if new_arrival is not None:
        query = query.filter(Product.is_new_arrival.is_(new_arrival))
    if best_seller is not None:
        query = query.filter(Product.is_best_seller.is_(best_seller))
    if in_stock:
        query = query.filter(Product.stock_quantity > 0)

    if sort_by == "price_asc":
        query = query.order_by(effective_expr.asc(), Product.id.desc())
    elif sort_by == "price_desc":
        query = query.order_by(effective_expr.desc(), Product.id.desc())
    elif sort_by == "newest":
        query = query.order_by(Product.is_new_arrival.desc(), Product.created_at.desc(), Product.id.desc())
    elif sort_by == "rating":
        query = query.order_by(Product.rating.desc(), Product.review_count.desc())
    else:
        query = query.order_by(Product.popularity_score.desc(), Product.id.desc())

    total = query.order_by(None).count()
    total_pages = max(1, math.ceil(total / limit))
    offset = (page - 1) * limit
    items = query.offset(offset).limit(limit).all()

    return ProductListResponse(
        items=[serialize_product(p) for p in items],
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages,
    )


@router.get("/{slug_or_id}", response_model=ProductDetailResponse)
def get_product_detail(slug_or_id: str, db: Session = Depends(get_db)):
    query = db.query(Product).options(joinedload(Product.category)).filter(Product.is_active.is_(True))
    if slug_or_id.isdigit():
        product = query.filter(Product.id == int(slug_or_id)).first()
    else:
        product = query.filter(Product.slug == slug_or_id).first()

    if not product:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Product not found")

    related = (
        db.query(Product)
        .options(joinedload(Product.category))
        .filter(
            Product.is_active.is_(True),
            Product.category_id == product.category_id,
            Product.id != product.id,
        )
        .order_by(Product.popularity_score.desc())
        .limit(4)
        .all()
    )

    if len(related) < 4:
        existing_ids = {product.id, *(p.id for p in related)}
        extras = (
            db.query(Product)
            .options(joinedload(Product.category))
            .filter(Product.is_active.is_(True), ~Product.id.in_(existing_ids))
            .order_by(Product.popularity_score.desc())
            .limit(4 - len(related))
            .all()
        )
        related.extend(extras)

    return ProductDetailResponse(
        product=serialize_product(product),
        related_products=[serialize_product(p) for p in related],
    )

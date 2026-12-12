from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import Category, Product
from app.schemas.schemas import CategoryResponse
from app.services.serializers import serialize_category

router = APIRouter(prefix="/categories", tags=["Categories"])


@router.get("", response_model=List[CategoryResponse])
def list_categories(db: Session = Depends(get_db)):
    rows = (
        db.query(Category, func.count(Product.id).label("product_count"))
        .outerjoin(
            Product,
            (Product.category_id == Category.id) & (Product.is_active.is_(True)),
        )
        .group_by(Category.id)
        .order_by(Category.id.asc())
        .all()
    )
    return [serialize_category(cat, count) for cat, count in rows]


@router.get("/{slug}", response_model=CategoryResponse)
def get_category(slug: str, db: Session = Depends(get_db)):
    category = db.query(Category).filter(Category.slug == slug).first()
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    count = (
        db.query(func.count(Product.id))
        .filter(Product.category_id == category.id, Product.is_active.is_(True))
        .scalar()
        or 0
    )
    return serialize_category(category, count)

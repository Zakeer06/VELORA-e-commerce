from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.models import NewsletterSubscriber
from app.schemas.schemas import NewsletterRequest

router = APIRouter(prefix="/newsletter", tags=["Newsletter"])


@router.post("/subscribe", status_code=status.HTTP_201_CREATED)
def subscribe_newsletter(payload: NewsletterRequest, db: Session = Depends(get_db)):
    email_norm = payload.email.strip().lower()
    existing = db.query(NewsletterSubscriber).filter(NewsletterSubscriber.email == email_norm).first()
    if existing:
        return {"message": "You are already subscribed to the VELORA private list.", "email": email_norm}

    sub = NewsletterSubscriber(email=email_norm)
    db.add(sub)
    db.commit()
    return {"message": "Welcome to VELORA. Your 10% welcome privilege awaits.", "email": email_norm}

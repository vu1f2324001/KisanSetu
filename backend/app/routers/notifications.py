
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.farmer import Farmer
from app.models.notification import Notification
from app.models.user import User
from app.dependencies import get_current_user


router = APIRouter(
    prefix="/api/notifications",
    tags=["Notifications"]
)


@router.get("/")
def get_my_notifications(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    farmer = db.query(Farmer).filter(
        Farmer.user_id == current_user.id
    ).first()

    if not farmer:
        return []

    notifications = db.query(Notification).filter(
        Notification.farmer_id == farmer.id
    ).order_by(
        Notification.created_at.desc()
    ).all()

    return [
        {
            "id": item.id,
            "title": item.title,
            "message": item.message,
            "notification_type": item.notification_type,
            "status": item.status,
            "is_read": item.is_read,
            "created_at": item.created_at
        }
        for item in notifications
    ]


@router.patch("/{notification_id}/read")
def mark_notification_as_read(
    notification_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    farmer = db.query(Farmer).filter(
        Farmer.user_id == current_user.id
    ).first()

    if not farmer:
        raise HTTPException(
            status_code=404,
            detail="Farmer profile not found."
        )

    notification = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.farmer_id == farmer.id
    ).first()

    if not notification:
        raise HTTPException(
            status_code=404,
            detail="Notification not found."
        )

    notification.is_read = True
    db.commit()
    db.refresh(notification)

    return {
        "message": "Notification marked as read.",
        "id": notification.id,
        "is_read": notification.is_read
    }


@router.get("/unread-count")
def get_unread_notification_count(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    farmer = db.query(Farmer).filter(
        Farmer.user_id == current_user.id
    ).first()

    if not farmer:
        return {"unread_count": 0}

    count = db.query(Notification).filter(
        Notification.farmer_id == farmer.id,
        Notification.is_read == False
    ).count()

    return {"unread_count": count}

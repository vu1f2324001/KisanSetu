
from sqlalchemy.orm import Session

from app.models.notification import Notification
from app.models.farmer import Farmer


def create_notification(
    db: Session,
    farmer_id: str,
    title: str,
    message: str,
    notification_type: str,
    claim_id: str | None = None
):
    farmer = db.query(Farmer).filter(
        Farmer.id == farmer_id
    ).first()

    if not farmer:
        raise ValueError("Farmer not found.")

    # Respect separate notification consent
    if not farmer.consent_given or not farmer.notification_consent:
        return None

    notification = Notification(
        farmer_id=farmer.id,
        claim_id=claim_id,
        title=title,
        message=message,
        notification_type=notification_type,
        status="PENDING"
    )

    db.add(notification)
    db.commit()
    db.refresh(notification)

    return notification


from datetime import datetime, timezone
import uuid

from sqlalchemy import Column, String, DateTime, Text, Boolean, ForeignKey

from app.database import Base


class Notification(Base):
    __tablename__ = "notifications"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    farmer_id = Column(
        String(36),
        ForeignKey("farmers.id"),
        nullable=False
    )

    claim_id = Column(
        String(36),
        ForeignKey("claims.id"),
        nullable=True
    )

    title = Column(String(200), nullable=False)
    message = Column(Text, nullable=False)

    notification_type = Column(String(50), nullable=False)
    status = Column(String(30), default="PENDING", nullable=False)

    is_read = Column(Boolean, default=False, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

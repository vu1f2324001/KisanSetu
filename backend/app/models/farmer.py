
from datetime import datetime, timezone
import uuid

from sqlalchemy import Column, String, Boolean, DateTime, ForeignKey
from app.database import Base


class Farmer(Base):
    __tablename__ = "farmers"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id"), nullable=True)

    full_name = Column(String(150), nullable=False)
    phone = Column(String(20), nullable=True)

    state = Column(String(100), nullable=False)
    district = Column(String(100), nullable=False)
    village = Column(String(150), nullable=False)

    crop = Column(String(100), nullable=True)
    land_area = Column(String(50), nullable=True)

    consent_given = Column(Boolean, default=False, nullable=False)
    notification_consent = Column(Boolean, default=False, nullable=False)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

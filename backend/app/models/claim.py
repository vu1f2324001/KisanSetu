
from datetime import datetime, timezone
import uuid

from sqlalchemy import Column, String, DateTime, Boolean, Float, Text, ForeignKey
from app.database import Base


class Claim(Base):
    __tablename__ = "claims"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))

    farmer_id = Column(String(36), ForeignKey("farmers.id"), nullable=True)

    farmer_name = Column(String(150), nullable=False)
    village = Column(String(150), nullable=False)
    crop = Column(String(100), nullable=False)
    season = Column(String(50), nullable=False)

    loss_category = Column(String(50), nullable=False)
    incident_time = Column(DateTime(timezone=True), nullable=False)

    farmer_declaration = Column(Text, nullable=False)

    consent_given = Column(Boolean, default=False, nullable=False)
    rule_applies = Column(Boolean, default=False, nullable=False)

    deadline = Column(DateTime(timezone=True), nullable=True)
    deadline_status = Column(String(50), nullable=True)

    claim_status = Column(String(50), default="DRAFT", nullable=False)
    priority_score = Column(Float, default=0.0)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

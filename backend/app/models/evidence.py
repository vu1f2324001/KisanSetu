
from datetime import datetime, timezone
import uuid

from sqlalchemy import (
    Column,
    String,
    DateTime,
    Integer,
    ForeignKey
)

from app.database import Base


class Evidence(Base):
    __tablename__ = "evidence"

    id = Column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4())
    )

    claim_id = Column(
        String(36),
        ForeignKey("claims.id"),
        nullable=False,
        index=True
    )

    uploaded_by = Column(
        String(36),
        ForeignKey("users.id"),
        nullable=False
    )

    original_filename = Column(String(255), nullable=False)
    stored_filename = Column(String(255), nullable=False)

    file_type = Column(String(50), nullable=False)
    file_size = Column(Integer, nullable=False)

    storage_path = Column(String(500), nullable=False)

    storage_status = Column(
        String(30),
        default="TEMPORARY",
        nullable=False
    )

    expires_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc)
    )

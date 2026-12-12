
from pydantic import BaseModel, Field


class FarmerCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    phone: str | None = None

    state: str
    district: str
    village: str

    crop: str | None = None
    land_area: str | None = None

    consent_given: bool
    notification_consent: bool = False


class FarmerUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=150)
    phone: str | None = None

    state: str | None = None
    district: str | None = None
    village: str | None = None

    crop: str | None = None
    land_area: str | None = None


class FarmerResponse(BaseModel):
    id: str
    full_name: str
    phone: str | None = None

    state: str
    district: str
    village: str

    crop: str | None = None
    land_area: str | None = None

    consent_given: bool
    notification_consent: bool

    model_config = {"from_attributes": True}

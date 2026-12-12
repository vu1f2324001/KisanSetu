
from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


class ClaimCreate(BaseModel):
    season: str = Field(min_length=2, max_length=50)

    loss_category: str = Field(
        description="Example: localized_calamity or post_harvest"
    )

    incident_time: datetime

    farmer_declaration: str = Field(min_length=10)


class ClaimResponse(BaseModel):
    id: str
    farmer_name: str
    village: str
    crop: str
    loss_category: str

    deadline: datetime | None = None
    deadline_status: str | None = None

    claim_status: str
    priority_score: float

    model_config = ConfigDict(from_attributes=True)

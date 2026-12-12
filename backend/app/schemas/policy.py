
from pydantic import BaseModel, Field


class PolicyCheckRequest(BaseModel):
    policy_name: str = Field(min_length=2, max_length=150)

    loss_category: str

    policy_active: bool
    premium_paid: bool
    crop_notified: bool
    area_notified: bool


class PolicyCheckResponse(BaseModel):
    policy_name: str
    loss_category: str
    status: str
    missing_checks: list[str]

    official_eligibility_confirmed: bool
    disclaimer: str


from fastapi import APIRouter, Depends

from app.dependencies import get_current_user
from app.models.user import User

from app.schemas.policy import (
    PolicyCheckRequest,
    PolicyCheckResponse
)

from app.services.policy_engine import check_policy_eligibility


router = APIRouter(
    prefix="/api/policies",
    tags=["Policy Eligibility"]
)


@router.post(
    "/check-eligibility",
    response_model=PolicyCheckResponse
)
def check_eligibility(
    data: PolicyCheckRequest,
    current_user: User = Depends(get_current_user)
):
    result = check_policy_eligibility(
        policy_name=data.policy_name,
        loss_category=data.loss_category,
        policy_active=data.policy_active,
        premium_paid=data.premium_paid,
        crop_notified=data.crop_notified,
        area_notified=data.area_notified
    )

    return result

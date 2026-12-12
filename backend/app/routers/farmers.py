
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.farmer import Farmer
from app.models.user import User
from app.schemas.farmer import (
    FarmerCreate,
    FarmerUpdate,
    FarmerResponse
)
from app.dependencies import get_current_user

router = APIRouter(prefix="/api/farmers", tags=["Farmers"])


@router.post("/", response_model=FarmerResponse)
def create_farmer_profile(
    data: FarmerCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if not data.consent_given:
        raise HTTPException(
            status_code=400,
            detail="Farmer consent is required."
        )

    existing = db.query(Farmer).filter(
        Farmer.user_id == current_user.id
    ).first()

    if existing:
        raise HTTPException(
            status_code=400,
            detail="Farmer profile already exists."
        )

    farmer = Farmer(
        user_id=current_user.id,
        full_name=data.full_name,
        phone=data.phone,
        state=data.state,
        district=data.district,
        village=data.village,
        crop=data.crop,
        land_area=data.land_area,
        consent_given=data.consent_given,
        notification_consent=data.notification_consent
    )

    db.add(farmer)
    db.commit()
    db.refresh(farmer)

    return farmer


@router.get("/me", response_model=FarmerResponse)
def get_my_farmer_profile(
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

    return farmer


@router.patch("/me", response_model=FarmerResponse)
def update_my_farmer_profile(
    data: FarmerUpdate,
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

    update_data = data.model_dump(exclude_unset=True)

    if not update_data:
        raise HTTPException(
            status_code=400,
            detail="No profile information provided for update."
        )

    for field, value in update_data.items():
        setattr(farmer, field, value)

    db.commit()
    db.refresh(farmer)

    return farmer


@router.patch("/consent")
def update_my_consent(
    consent_given: bool,
    notification_consent: bool = False,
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

    farmer.consent_given = consent_given
    farmer.notification_consent = (
        notification_consent if consent_given else False
    )

    db.commit()
    db.refresh(farmer)

    return {
        "message": "Consent preferences updated.",
        "consent_given": farmer.consent_given,
        "notification_consent": farmer.notification_consent
    }


from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.services.audit_service import record_audit
from app.database import get_db
from app.models.claim import Claim
from app.models.farmer import Farmer
from app.models.user import User
from app.schemas.claim import ClaimCreate, ClaimResponse
from app.services.deadline_engine import calculate_deadline
from app.services.priority_engine import calculate_priority
from app.dependencies import get_current_user

router = APIRouter(prefix="/api/claims", tags=["Claims"])


@router.post("/", response_model=ClaimResponse)
def create_claim(
    data: ClaimCreate,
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

    if not farmer.consent_given:
        raise HTTPException(
            status_code=403,
            detail="Farmer consent is required to create a claim draft."
        )

    if not farmer.crop:
        raise HTTPException(
            status_code=400,
            detail="Please add your crop to your farmer profile first."
        )

    # Do not assume that the 72-hour rule applies.
    # Official policy configuration must verify applicability.
    deadline_data = calculate_deadline(
        incident_time=data.incident_time,
        loss_category=data.loss_category,
        rule_applies=False
    )

    priority_data = calculate_priority(
        deadline_status=deadline_data["status"],
        information_complete=True
    )

    claim = Claim(
        farmer_id=farmer.id,
        farmer_name=farmer.full_name,
        village=farmer.village,
        crop=farmer.crop,
        season=data.season,
        loss_category=data.loss_category,
        incident_time=data.incident_time,
        farmer_declaration=data.farmer_declaration,
        consent_given=farmer.consent_given,
        rule_applies=False,
        deadline=None,
        deadline_status=deadline_data["status"],
        claim_status="DRAFT",
        priority_score=priority_data["priority_score"]
    )

    db.add(claim)
    db.commit()
    db.refresh(claim)
    record_audit(
        db=db,
        actor_id=current_user.id,
        action="CLAIM_CREATED",
        entity_type="CLAIM",
        entity_id=claim.id,
        details={
         "farmer_name": claim.farmer_name,
         "village": claim.village,
         "crop": claim.crop,
         "claim_status": claim.claim_status
        }
    )
    return claim


@router.get("/", response_model=list[ClaimResponse])
def get_claims(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "FARMER":
        farmer = db.query(Farmer).filter(
            Farmer.user_id == current_user.id
        ).first()

        if not farmer:
            return []

        return db.query(Claim).filter(
            Claim.farmer_id == farmer.id
        ).order_by(Claim.created_at.desc()).all()

    if current_user.role not in {"MITRA", "OFFICER", "ADMIN"}:
        raise HTTPException(
            status_code=403,
            detail="You do not have permission to view claims."
        )

    return db.query(Claim).order_by(
        Claim.created_at.desc()
    ).all()


@router.get("/{claim_id}", response_model=ClaimResponse)
def get_claim(
    claim_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    claim = db.query(Claim).filter(
        Claim.id == claim_id
    ).first()

    if not claim:
        raise HTTPException(
            status_code=404,
            detail="Claim not found."
        )

    if current_user.role == "FARMER":
        farmer = db.query(Farmer).filter(
            Farmer.user_id == current_user.id
        ).first()

        if not farmer or claim.farmer_id != farmer.id:
            raise HTTPException(
                status_code=403,
                detail="You cannot access another farmer's claim."
            )

    elif current_user.role not in {"MITRA", "OFFICER", "ADMIN"}:
        raise HTTPException(
            status_code=403,
            detail="You do not have permission to view this claim."
        )

    return claim

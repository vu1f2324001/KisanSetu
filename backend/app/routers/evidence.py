
from fastapi import (
    APIRouter,
    Depends,
    File,
    UploadFile,
    HTTPException
)
from sqlalchemy.orm import Session
from pathlib import Path
from fastapi.responses import FileResponse
from app.database import get_db
from app.dependencies import get_current_user
from app.models.user import User
from app.models.claim import Claim
from app.models.evidence import Evidence
from app.schemas.evidence import EvidenceResponse
from app.services.evidence_service import (
    validate_evidence_file,
    save_evidence_file
)

router = APIRouter(
    prefix="/api/evidence",
    tags=["Evidence Locker"]
)


@router.post(
    "/upload/{claim_id}",
    response_model=EvidenceResponse
)
async def upload_evidence(
    claim_id: str,
    file: UploadFile = File(...),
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

    # Only the farmer who owns this claim can upload.
    if current_user.role != "FARMER":
        raise HTTPException(
            status_code=403,
            detail="Evidence upload is restricted to the claim owner."
        )

    if claim.farmer_id is None:
        raise HTTPException(
            status_code=403,
            detail="Claim ownership could not be verified."
        )

    from app.models.farmer import Farmer

    farmer = db.query(Farmer).filter(
        Farmer.user_id == current_user.id
    ).first()

    if not farmer or claim.farmer_id != farmer.id:
        raise HTTPException(
            status_code=403,
            detail="You cannot upload evidence to another farmer's claim."
        )

    if not farmer.consent_given:
        raise HTTPException(
            status_code=403,
            detail="Farmer consent is required."
        )

    content = await file.read(5 * 1024 * 1024 + 1)

    try:
        validate_evidence_file(file.filename or "", content)

        saved = save_evidence_file(
            filename=file.filename or "",
            file_content=content
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    evidence = Evidence(
        claim_id=claim.id,
        uploaded_by=current_user.id,
        original_filename=file.filename or "uploaded_file",
        stored_filename=saved["stored_filename"],
        file_type=file.content_type or "application/octet-stream",
        file_size=len(content),
        storage_path=saved["storage_path"],
        storage_status="TEMPORARY"
    )

    try:
        db.add(evidence)
        db.commit()
        db.refresh(evidence)

    except Exception:
        db.rollback()

        from pathlib import Path
        Path(saved["storage_path"]).unlink(missing_ok=True)

        raise HTTPException(
            status_code=500,
            detail="Evidence could not be saved."
        )

    return evidence


@router.get("/download/{evidence_id}")
def download_evidence(
    evidence_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    evidence = db.query(Evidence).filter(
        Evidence.id == evidence_id
    ).first()

    if not evidence:
        raise HTTPException(
            status_code=404,
            detail="Evidence not found."
        )

    if current_user.role != "FARMER":
        raise HTTPException(
            status_code=403,
            detail="Download access denied."
        )

    from app.models.farmer import Farmer

    farmer = db.query(Farmer).filter(
        Farmer.user_id == current_user.id
    ).first()

    claim = db.query(Claim).filter(
        Claim.id == evidence.claim_id
    ).first()

    if (
        not farmer
        or not claim
        or claim.farmer_id != farmer.id
        or evidence.uploaded_by != current_user.id
    ):
        raise HTTPException(
            status_code=403,
            detail="You cannot download this evidence."
        )

    file_path = Path(evidence.storage_path)

    if not file_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="Stored evidence file not found."
        )

    return FileResponse(
        path=file_path,
        filename=evidence.original_filename,
        media_type=evidence.file_type
    )


@router.get("/claim/{claim_id}", response_model=list[EvidenceResponse])
def list_claim_evidence(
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

    if current_user.role != "FARMER":
        raise HTTPException(
            status_code=403,
            detail="Access denied."
        )

    from app.models.farmer import Farmer

    farmer = db.query(Farmer).filter(
        Farmer.user_id == current_user.id
    ).first()

    if not farmer or claim.farmer_id != farmer.id:
        raise HTTPException(
            status_code=403,
            detail="You cannot view another farmer's evidence."
        )

    return db.query(Evidence).filter(
        Evidence.claim_id == claim.id,
        Evidence.uploaded_by == current_user.id
    ).order_by(Evidence.created_at.desc()).all()


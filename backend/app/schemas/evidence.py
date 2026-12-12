
from pydantic import BaseModel


class EvidenceResponse(BaseModel):
    id: str
    claim_id: str
    original_filename: str
    file_type: str
    file_size: int
    storage_status: str

    model_config = {"from_attributes": True}

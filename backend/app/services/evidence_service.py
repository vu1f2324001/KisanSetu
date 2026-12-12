
from pathlib import Path
from uuid import uuid4


MAX_FILE_SIZE = 5 * 1024 * 1024

ALLOWED_SIGNATURES = {
    ".pdf": [b"%PDF-"],
    ".jpg": [b"\xff\xd8\xff"],
    ".jpeg": [b"\xff\xd8\xff"],
    ".png": [b"\x89PNG\r\n\x1a\n"]
}


def validate_evidence_file(
    filename: str,
    file_content: bytes
):
    extension = Path(filename).suffix.lower()

    if extension not in ALLOWED_SIGNATURES:
        raise ValueError("Only PDF, JPG, JPEG and PNG files are allowed.")

    if not file_content:
        raise ValueError("Uploaded file is empty.")

    if len(file_content) > MAX_FILE_SIZE:
        raise ValueError("File size must not exceed 5 MB.")

    valid_signature = any(
        file_content.startswith(signature)
        for signature in ALLOWED_SIGNATURES[extension]
    )

    if not valid_signature:
        raise ValueError("File content does not match its extension.")

    return extension


def save_evidence_file(
    filename: str,
    file_content: bytes
):
    extension = validate_evidence_file(
        filename,
        file_content
    )

    upload_directory = Path("uploads") / "evidence"
    upload_directory.mkdir(parents=True, exist_ok=True)

    stored_filename = f"{uuid4().hex}{extension}"
    file_path = upload_directory / stored_filename

    file_path.write_bytes(file_content)

    return {
        "stored_filename": stored_filename,
        "storage_path": str(file_path)
    }

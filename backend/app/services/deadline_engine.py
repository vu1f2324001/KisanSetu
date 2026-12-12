
from datetime import datetime, timedelta, timezone


SUPPORTED_CATEGORIES = {
    "localized_calamity",
    "post_harvest"
}


def calculate_deadline(
    incident_time: datetime,
    loss_category: str,
    rule_applies: bool = False,
    reporting_hours: int = 72
):
    if incident_time.tzinfo is None:
        raise ValueError("Incident time must include timezone.")

    if reporting_hours <= 0:
        raise ValueError("Reporting hours must be positive.")

    if loss_category not in SUPPORTED_CATEGORIES or not rule_applies:
        return {
            "status": "RULE_VERIFICATION_REQUIRED",
            "deadline": None,
            "remaining_hours": None,
            "rule_used": None,
            "explanation": (
                "Applicable reporting rule must be verified "
                "for this loss category and policy."
            )
        }

    deadline = incident_time + timedelta(hours=reporting_hours)
    now = datetime.now(timezone.utc)

    remaining = (deadline - now).total_seconds() / 3600

    if remaining <= 0:
        status = "EXPIRED"
    elif remaining <= 12:
        status = "CRITICAL"
    elif remaining <= 24:
        status = "APPROACHING"
    else:
        status = "SAFE"

    return {
        "status": status,
        "deadline": deadline,
        "remaining_hours": round(remaining, 2),
        "rule_used": f"CONFIGURED_{reporting_hours}_HOURS",
        "explanation": (
            "Calculated using the configured demonstration rule. "
            "Verify the applicable official PMFBY provisions."
        )
    }

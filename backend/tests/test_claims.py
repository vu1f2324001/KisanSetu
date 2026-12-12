
from app.services.priority_engine import calculate_priority


def test_critical_claim_priority():
    result = calculate_priority(
        deadline_status="CRITICAL",
        information_complete=True
    )

    assert result["priority_score"] == 40
    assert result["priority"] == "MEDIUM"


def test_incomplete_claim_priority():
    result = calculate_priority(
        deadline_status="SAFE",
        information_complete=False
    )

    assert result["priority_score"] == 30
    assert result["priority"] == "LOW"


def test_high_priority_claim():
    result = calculate_priority(
        deadline_status="CRITICAL",
        information_complete=False,
        assistance_pending=True
    )

    assert result["priority_score"] == 75
    assert result["priority"] == "HIGH"

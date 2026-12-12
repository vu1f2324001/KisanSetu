
from datetime import datetime, timezone, timedelta

import pytest

from app.services.deadline_engine import calculate_deadline


def test_deadline_rule_not_verified():
    incident = datetime.now(timezone.utc)

    result = calculate_deadline(
        incident_time=incident,
        loss_category="localized_calamity",
        rule_applies=False
    )

    assert result["status"] == "RULE_VERIFICATION_REQUIRED"
    assert result["deadline"] is None


def test_deadline_calculation():
    incident = datetime.now(timezone.utc)

    result = calculate_deadline(
        incident_time=incident,
        loss_category="localized_calamity",
        rule_applies=True
    )

    expected_deadline = incident + timedelta(hours=72)

    assert result["deadline"] == expected_deadline
    assert result["rule_used"] == "CONFIGURED_72_HOURS"


def test_unsupported_loss_category():
    incident = datetime.now(timezone.utc)

    result = calculate_deadline(
        incident_time=incident,
        loss_category="unknown_category",
        rule_applies=True
    )

    assert result["status"] == "RULE_VERIFICATION_REQUIRED"


def test_timezone_required():
    incident = datetime.now()

    with pytest.raises(ValueError):
        calculate_deadline(
            incident_time=incident,
            loss_category="localized_calamity",
            rule_applies=True
        )


def test_invalid_reporting_hours():
    incident = datetime.now(timezone.utc)

    with pytest.raises(ValueError):
        calculate_deadline(
            incident_time=incident,
            loss_category="localized_calamity",
            rule_applies=True,
            reporting_hours=0
        )

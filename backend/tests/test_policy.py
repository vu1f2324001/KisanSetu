
from app.services.policy_engine import check_policy_eligibility


def test_policy_potential_match():
    result = check_policy_eligibility(
        policy_name="PMFBY Demo Policy",
        loss_category="localized_calamity",
        policy_active=True,
        premium_paid=True,
        crop_notified=True,
        area_notified=True
    )

    assert result["status"] == "POTENTIAL_MATCH"
    assert result["official_eligibility_confirmed"] is False
    assert result["missing_checks"] == []


def test_policy_verification_required():
    result = check_policy_eligibility(
        policy_name="PMFBY Demo Policy",
        loss_category="localized_calamity",
        policy_active=False,
        premium_paid=False,
        crop_notified=True,
        area_notified=False
    )

    assert result["status"] == "VERIFICATION_REQUIRED"
    assert len(result["missing_checks"]) == 3


def test_unsupported_loss_category():
    result = check_policy_eligibility(
        policy_name="PMFBY Demo Policy",
        loss_category="unknown",
        policy_active=True,
        premium_paid=True,
        crop_notified=True,
        area_notified=True
    )

    assert result["status"] == "VERIFICATION_REQUIRED"

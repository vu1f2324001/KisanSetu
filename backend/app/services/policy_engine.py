
SUPPORTED_LOSS_CATEGORIES = {
    "localized_calamity",
    "post_harvest",
    "prevented_sowing",
    "mid_season_adversity",
    "widespread_disaster"
}


def check_policy_eligibility(
    policy_name: str,
    loss_category: str,
    policy_active: bool,
    premium_paid: bool,
    crop_notified: bool,
    area_notified: bool
):
    """
    Basic configurable policy screening.
    This is not an official PMFBY eligibility decision.
    """

    missing_checks = []

    if not policy_name.strip():
        missing_checks.append("Policy name not provided.")

    if not policy_active:
        missing_checks.append("Policy active status not verified.")

    if not premium_paid:
        missing_checks.append("Premium payment not confirmed.")

    if not crop_notified:
        missing_checks.append("Crop notification not verified.")

    if not area_notified:
        missing_checks.append("Notified area status not verified.")

    if loss_category not in SUPPORTED_LOSS_CATEGORIES:
        missing_checks.append("Loss category requires policy verification.")

    if missing_checks:
        status = "VERIFICATION_REQUIRED"
    else:
        status = "POTENTIAL_MATCH"

    return {
        "policy_name": policy_name,
        "loss_category": loss_category,
        "status": status,
        "missing_checks": missing_checks,
        "official_eligibility_confirmed": False,
        "disclaimer": (
            "This is preliminary screening only. "
            "Verify applicable policy terms and official PMFBY rules."
        )
    }

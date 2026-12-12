
def calculate_priority(
    deadline_status: str,
    information_complete: bool = True,
    assistance_pending: bool = False,
    acknowledgement_pending: bool = False
):
    score = 0

    deadline_scores = {
        "EXPIRED": 50,
        "CRITICAL": 40,
        "APPROACHING": 30,
        "SAFE": 10,
        "RULE_VERIFICATION_REQUIRED": 20
    }

    score += deadline_scores.get(deadline_status, 20)

    if not information_complete:
        score += 20

    if assistance_pending:
        score += 15

    if acknowledgement_pending:
        score += 15

    score = min(score, 100)

    if score >= 70:
        priority = "HIGH"
    elif score >= 40:
        priority = "MEDIUM"
    else:
        priority = "LOW"

    return {
        "priority_score": score,
        "priority": priority
    }

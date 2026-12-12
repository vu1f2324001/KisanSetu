
from datetime import datetime, timezone


def get_weather_alert(
    district: str,
    state: str,
    mock_mode: bool = True
):
    """
    Demo weather alert service.
    Weather exposure is not proof of crop loss.
    """

    if mock_mode:
        return {
            "district": district,
            "state": state,
            "alert_type": "HEAVY_RAINFALL",
            "severity": "HIGH",
            "description": (
                "Demo alert: Heavy rainfall risk detected "
                "in this region."
            ),
            "source": "MOCK_WEATHER_DATA",
            "is_mock": True,
            "observed_at": datetime.now(timezone.utc).isoformat(),
            "crop_loss_confirmed": False
        }

    return {
        "district": district,
        "state": state,
        "alert_type": "NO_DATA",
        "severity": "UNKNOWN",
        "description": "Live weather provider is not configured.",
        "source": "NO_PROVIDER",
        "is_mock": False,
        "crop_loss_confirmed": False
    }

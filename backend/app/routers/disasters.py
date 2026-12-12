
from fastapi import APIRouter, Query

from app.config import settings
from app.services.weather_service import get_weather_alert


router = APIRouter(
    prefix="/api/disasters",
    tags=["Disaster Impact Radar"]
)


@router.get("/weather-alert")
def get_disaster_weather_alert(
    district: str = Query(min_length=2),
    state: str = Query(min_length=2)
):
    alert = get_weather_alert(
        district=district,
        state=state,
        mock_mode=settings.MOCK_MODE
    )

    return {
        "message": "Weather exposure alert retrieved.",
        "warning": (
            "Weather exposure is not proof of crop loss."
        ),
        "alert": alert
    }

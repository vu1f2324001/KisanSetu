
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    APP_NAME: str = "KisanSetu"
    DEBUG: bool = True
    MOCK_MODE: bool = True

    DATABASE_URL: str = "sqlite:///./kisansetu.db"
    SECRET_KEY: str = "change-this-secret-before-deployment"

    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60

    GEMINI_API_KEY: str = ""
    WEATHER_API_KEY: str = ""

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )


settings = Settings()

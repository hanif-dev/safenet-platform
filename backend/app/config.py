from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "SafeNet Japan"
    SECRET_KEY: str = "safenet-japan-secret-key-change-in-production-2024"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24
    DATABASE_URL: str = "sqlite:///./safenet.db"
    API_V1_STR: str = "/api/v1"

    class Config:
        env_file = ".env"

settings = Settings()

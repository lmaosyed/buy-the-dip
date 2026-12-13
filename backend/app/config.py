import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./equity.db")
    MONGO_URL: str = os.getenv("MONGO_URL", "mongodb://localhost:27017/equity_db")

    NSE_API_TIMEOUT: int = 30
    NEWS_API_KEY: str = os.getenv("NEWS_API_KEY", "")

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()

# core/config.py

"""
Application Configuration
"""

import os
from typing import List

from pydantic_settings import BaseSettings



from dotenv import load_dotenv

# Load .env automatically
load_dotenv()


class Settings(BaseSettings):

    # =====================================================
    # APP INFO
    # =====================================================
    APP_NAME: str = "Hindalco ABF Management System"
    APP_VERSION: str = "2.0.0"
    DEBUG: bool = False

    # =====================================================
    # DATABASE
    # =====================================================
    # DB_HOST: str = "host.docker.internal"
    DB_HOST: str = "192.168.2.240"
    DB_PORT: int = int(os.getenv("DB_PORT", 5432))
    DB_USER: str = os.getenv("DB_USER", "postgres")
    DB_PASSWORD: str = os.getenv("DB_PASSWORD", "postgres")
    DB_NAME: str = os.getenv("DB_NAME", "hindalco")

    DB_MIN_SIZE: int = 1
    DB_MAX_SIZE: int = 10

    # =====================================================
    # JWT
    # =====================================================
    JWT_SECRET: str = os.getenv("JWT_SECRET", "change-this-secret")
    JWT_ALGORITHM: str = "HS256"

    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    ACCESS_TOKEN_REMEMBER_EXPIRE_MINUTES: int = 60
    RESET_TOKEN_EXPIRE_MINUTES: int = 15

    # =====================================================
    # SMTP EMAIL CONFIG
    # =====================================================
    SMTP_HOST: str = os.getenv("SMTP_HOST", "smtp.gmail.com")
    SMTP_PORT: int = int(os.getenv("SMTP_PORT", 587))
    SMTP_USER: str = os.getenv("SMTP_USER", "mahan.hindalco2025@gmail.com")
    SMTP_PASSWORD: str = os.getenv("SMTP_PASSWORD", "jwsexnzlfgkdrqya")
    SMTP_FROM: str = os.getenv("SMTP_FROM", "mahan.hindalco2025@gmail.com")

    # =====================================================
    # FRONTEND
    # =====================================================
    FRONTEND_URL: str = os.getenv("FRONTEND_URL", "http://192.168.2.240:3010")

    # =====================================================
    # CORS
    # =====================================================
    ALLOWED_ORIGINS: List[str] = ["*"]

    # =====================================================
    # SAM AI ENGINE
    # =====================================================
    SAM_CONTROL_BASE: str = os.getenv(
        "SAM_CONTROL_BASE",
        "http://192.168.2.240:9005"
    )

    # =====================================================
    # FILE CONFIG
    # =====================================================
    CONFIG_FILE: str = "custom.config"

    class Config:
        env_file = ".env"
        case_sensitive = True


# Global settings object
settings = Settings()

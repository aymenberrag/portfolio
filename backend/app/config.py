"""
Configuration objects.

Nothing sensitive has a default here beyond what's safe for local dev.
Every real secret (SECRET_KEY, DATABASE_URL, ANTHROPIC_API_KEY) must come
from the environment — see .env.example for the full list.
"""

import os
from datetime import timedelta


def _split_origins(raw: str | None) -> list[str]:
    if not raw:
        return []
    return [origin.strip() for origin in raw.split(",") if origin.strip()]


class Config:
    """Base config — safe defaults, everything secret pulled from env."""

    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-only-insecure-key-change-me")

    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL", "sqlite:///dev.db"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    SQLALCHEMY_ENGINE_OPTIONS = {"pool_pre_ping": True}

    # Comma-separated list of exact frontend origins allowed to call this
    # API with credentials. No wildcard, ever — see app/extensions.py.
    CORS_ORIGINS = _split_origins(os.environ.get("CORS_ORIGINS"))

    RATELIMIT_STORAGE_URI = os.environ.get("RATELIMIT_STORAGE_URI", "memory://")
    RATELIMIT_DEFAULT = "200 per day;50 per hour"

    ANTHROPIC_API_KEY = os.environ.get("ANTHROPIC_API_KEY")
    ANTHROPIC_MODEL = os.environ.get("ANTHROPIC_MODEL", "claude-sonnet-4-6")

    MAX_CONTENT_LENGTH = 64 * 1024  # 64 KB — this API only ever accepts small JSON bodies

    JSON_SORT_KEYS = False

    # Passed through to Flask-Talisman.
    FORCE_HTTPS = True
    PERMANENT_SESSION_LIFETIME = timedelta(hours=1)


class DevelopmentConfig(Config):
    DEBUG = True
    FORCE_HTTPS = False
    CORS_ORIGINS = _split_origins(
        os.environ.get("CORS_ORIGINS", "http://localhost:5173")
    )


class TestingConfig(Config):
    TESTING = True
    FORCE_HTTPS = False
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    RATELIMIT_ENABLED = False
    SECRET_KEY = "testing-secret-key"


class ProductionConfig(Config):
    DEBUG = False
    FORCE_HTTPS = True

    @staticmethod
    def validate() -> None:
        """
        Fail loudly at startup rather than silently running with an
        insecure default in production. Flask's `from_object` reads class
        attributes directly and never instantiates the config class, so
        this is called explicitly from create_app() instead of __init__.
        """
        missing = [
            name
            for name in ("SECRET_KEY", "DATABASE_URL")
            if not os.environ.get(name)
        ]
        if missing:
            raise RuntimeError(
                f"Missing required production environment variables: {', '.join(missing)}"
            )


config_by_name = {
    "development": DevelopmentConfig,
    "testing": TestingConfig,
    "production": ProductionConfig,
}


def get_config(name: str | None = None):
    name = name or os.environ.get("FLASK_ENV", "development")
    return config_by_name.get(name, DevelopmentConfig)

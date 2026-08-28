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

    # --- Admin auth (flask-jwt-extended) ---------------------------------
    # Deliberately a *separate* secret from SECRET_KEY: rotating one never
    # silently invalidates the other, and a leak of one doesn't compromise
    # the other's signing domain.
    JWT_SECRET_KEY = os.environ.get("JWT_SECRET_KEY", "dev-only-insecure-jwt-key-change-me")
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(minutes=15)
    JWT_REFRESH_TOKEN_EXPIRES = timedelta(days=7)

    # Access token: sent in the Authorization header, kept only in React
    # memory on the frontend — never persisted, never in a cookie.
    # Refresh token: httpOnly cookie only. JS can never read it, so it's
    # inert against XSS; CSRF is covered by flask-jwt-extended's built-in
    # double-submit cookie (JWT_COOKIE_CSRF_PROTECT below).
    JWT_TOKEN_LOCATION = ["headers", "cookies"]
    JWT_ACCESS_COOKIE_PATH = "/api/admin"
    JWT_REFRESH_COOKIE_PATH = "/api/admin/auth/refresh"
    JWT_COOKIE_CSRF_PROTECT = True
    JWT_COOKIE_SAMESITE = "Strict"
    JWT_COOKIE_SECURE = True  # overridden to False in DevelopmentConfig only
    JWT_ACCESS_CSRF_HEADER_NAME = "X-CSRF-Token"
    JWT_REFRESH_CSRF_HEADER_NAME = "X-CSRF-Token"

    # Local uploads for admin-managed images (profile photo, project
    # screenshots). Served back out under /uploads by a dedicated route.
    UPLOAD_FOLDER = os.environ.get("UPLOAD_FOLDER", "uploads")
    MAX_UPLOAD_BYTES = 5 * 1024 * 1024  # 5 MB per file

    MAX_CONTENT_LENGTH = 6 * 1024 * 1024  # 6 MB — covers small JSON bodies and admin image uploads

    JSON_SORT_KEYS = False

    # Passed through to Flask-Talisman.
    FORCE_HTTPS = True
    PERMANENT_SESSION_LIFETIME = timedelta(hours=1)


class DevelopmentConfig(Config):
    DEBUG = True
    FORCE_HTTPS = False
    JWT_COOKIE_SECURE = False
    CORS_ORIGINS = _split_origins(
        os.environ.get("CORS_ORIGINS", "http://localhost:5173")
    )


class TestingConfig(Config):
    TESTING = True
    FORCE_HTTPS = False
    JWT_COOKIE_SECURE = False
    SQLALCHEMY_DATABASE_URI = "sqlite:///:memory:"
    RATELIMIT_ENABLED = False
    SECRET_KEY = "testing-secret-key-not-for-real-use-0000000000"
    JWT_SECRET_KEY = "testing-jwt-secret-key-not-for-real-use-00000000"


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
            for name in ("SECRET_KEY", "DATABASE_URL", "JWT_SECRET_KEY")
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

from flask import Flask

from app.config import get_config
from app.extensions import cors, db, limiter, migrate, talisman
from app.routes import register_blueprints
from app.utils.errors import register_error_handlers

# Content-Security-Policy: this API only ever returns JSON, so it can be
# maximally strict — no script/style/frame sources are ever needed here.
CSP = {
    "default-src": "'none'",
    "frame-ancestors": "'none'",
}


def create_app(config_name: str | None = None) -> Flask:
    app = Flask(__name__)

    config_class = get_config(config_name)
    app.config.from_object(config_class)
    if hasattr(config_class, "validate"):
        config_class.validate()

    _init_extensions(app)
    register_blueprints(app)
    register_error_handlers(app)

    @app.after_request
    def add_hardening_headers(response):
        # Talisman covers the standard set (CSP, X-Content-Type-Options,
        # Referrer-Policy, frame protection). Add the couple it doesn't.
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("Permissions-Policy", "geolocation=(), camera=(), microphone=()")
        return response

    return app


def _init_extensions(app: Flask) -> None:
    db.init_app(app)
    migrate.init_app(app, db)

    # Explicit allow-list only — never "*". CORS_ORIGINS comes from the
    # environment (see app/config.py) so each deployment sets its own real
    # frontend origin instead of inheriting a default.
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=False,
    )

    limiter.init_app(app)
    app.config.setdefault("RATELIMIT_ENABLED", True)

    talisman.init_app(
        app,
        force_https=app.config.get("FORCE_HTTPS", True),
        strict_transport_security=True,
        content_security_policy=CSP,
        referrer_policy="strict-origin-when-cross-origin",
        session_cookie_secure=app.config.get("FORCE_HTTPS", True),
    )

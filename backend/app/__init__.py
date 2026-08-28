from flask import Flask

from app.config import get_config
from app.extensions import cors, db, jwt, limiter, migrate, talisman
from app.routes import register_blueprints
from app.utils.errors import register_error_handlers
from app.cli import register_cli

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
    register_cli(app)

    @app.after_request
    def add_hardening_headers(response):
        # Talisman covers the standard set (CSP, X-Content-Type-Options,
        # Referrer-Policy, frame protection). Add the couple it doesn't.
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("Permissions-Policy", "geolocation=(), camera=(), microphone=()")
        return response

    return app


def _register_jwt_error_handlers(app: Flask) -> None:
    from flask import jsonify

    @jwt.unauthorized_loader
    def handle_missing_token(reason):
        return jsonify({"error": "Authentication required."}), 401

    @jwt.invalid_token_loader
    def handle_invalid_token(reason):
        return jsonify({"error": "Invalid or expired session."}), 401

    @jwt.expired_token_loader
    def handle_expired_token(header, payload):
        return jsonify({"error": "Session expired, please log in again."}), 401

    @jwt.revoked_token_loader
    def handle_revoked_token(header, payload):
        return jsonify({"error": "Session has been revoked."}), 401


def _init_extensions(app: Flask) -> None:
    db.init_app(app)
    migrate.init_app(app, db)

    # Explicit allow-list only — never "*". CORS_ORIGINS comes from the
    # environment (see app/config.py) so each deployment sets its own real
    # frontend origin instead of inheriting a default. Credentials are
    # required here because the admin refresh token rides in a cookie —
    # that's safe specifically *because* the origin list is an exact
    # allow-list rather than a wildcard.
    cors.init_app(
        app,
        resources={r"/api/*": {"origins": app.config["CORS_ORIGINS"]}},
        supports_credentials=True,
    )

    limiter.init_app(app)
    app.config.setdefault("RATELIMIT_ENABLED", True)

    jwt.init_app(app)
    _register_jwt_error_handlers(app)

    talisman.init_app(
        app,
        force_https=app.config.get("FORCE_HTTPS", True),
        strict_transport_security=True,
        content_security_policy=CSP,
        referrer_policy="strict-origin-when-cross-origin",
        session_cookie_secure=app.config.get("FORCE_HTTPS", True),
    )

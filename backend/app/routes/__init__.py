from flask import Flask

from app.routes.health import health_bp
from app.routes.contact import contact_bp
from app.routes.ai import ai_bp


def register_blueprints(app: Flask) -> None:
    # Every route lives under /api — keeps a clean boundary from anything
    # (like a future admin UI) that might one day be served at the root.
    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(contact_bp, url_prefix="/api")
    app.register_blueprint(ai_bp, url_prefix="/api")

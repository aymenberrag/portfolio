"""
Extension singletons.

Created unbound here and wired to the app inside create_app() — this is
what lets tests spin up a fresh app per test without import-order issues.
"""

from flask_sqlalchemy import SQLAlchemy
from flask_migrate import Migrate
from flask_cors import CORS
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from flask_talisman import Talisman
from flask_jwt_extended import JWTManager

db = SQLAlchemy()
migrate = Migrate()
cors = CORS()
talisman = Talisman()
jwt = JWTManager()

limiter = Limiter(
    key_func=get_remote_address,
    default_limits=[],  # set from app.config['RATELIMIT_DEFAULT'] in create_app
)

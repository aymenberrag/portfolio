from flask import Flask

from app.models.education import Education
from app.models.experience import Experience
from app.models.project import Project
from app.models.service import Service
from app.models.skill import Skill
from app.models.social_link import SocialLink

from app.schemas.education import education_schema
from app.schemas.experience import experience_schema
from app.schemas.project import project_schema
from app.schemas.service import service_schema
from app.schemas.skill import skill_schema
from app.schemas.social_link import social_link_schema

from app.utils.admin_crud import build_admin_crud_blueprint
from app.utils.public_crud import build_public_list_blueprint

from app.routes.health import health_bp
from app.routes.contact import contact_bp
from app.routes.ai import ai_bp

from app.routes.admin.auth import auth_bp
from app.routes.admin.messages import admin_messages_bp
from app.routes.admin.profile import admin_profile_bp
from app.routes.admin.settings import admin_settings_bp
from app.routes.admin.uploads import uploads_bp

from app.routes.public.profile import public_profile_bp
from app.routes.public.settings import public_settings_bp
from app.routes.public.uploads import uploads_serve_bp

# (resource name, model, schema) for every content type that's a plain
# orderable/publishable list -- this single table is what drives both the
# admin CRUD blueprints and the public read-only ones below.
_CRUD_RESOURCES = [
    ("projects", Project, project_schema),
    ("skills", Skill, skill_schema),
    ("experience", Experience, experience_schema),
    ("education", Education, education_schema),
    ("services", Service, service_schema),
    ("socials", SocialLink, social_link_schema),
]


def register_blueprints(app: Flask) -> None:
    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(contact_bp, url_prefix="/api")
    app.register_blueprint(ai_bp, url_prefix="/api")

    # --- Admin (all protected via @jwt_required() inside each route) ---
    app.register_blueprint(auth_bp, url_prefix="/api/admin/auth")
    app.register_blueprint(admin_messages_bp, url_prefix="/api/admin/messages")
    app.register_blueprint(admin_profile_bp, url_prefix="/api/admin/profile")
    app.register_blueprint(admin_settings_bp, url_prefix="/api/admin/settings")
    app.register_blueprint(uploads_bp, url_prefix="/api/admin/uploads")

    for resource_name, model, schema in _CRUD_RESOURCES:
        admin_bp = build_admin_crud_blueprint(name=resource_name, model=model, schema=schema)
        app.register_blueprint(admin_bp, url_prefix=f"/api/admin/{resource_name}")

    # --- Public (read-only, unauthenticated) ---
    app.register_blueprint(public_profile_bp, url_prefix="/api/profile")
    app.register_blueprint(public_settings_bp, url_prefix="/api/settings")
    app.register_blueprint(uploads_serve_bp)

    for resource_name, model, _schema in _CRUD_RESOURCES:
        public_bp = build_public_list_blueprint(name=resource_name, model=model)
        app.register_blueprint(public_bp, url_prefix=f"/api/{resource_name}")

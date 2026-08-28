from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

from app.models.site_settings import SiteSettings
from app.schemas.site_settings import site_settings_schema
from app.services.singleton_service import get_singleton, update_singleton

admin_settings_bp = Blueprint("admin_settings", __name__)


@admin_settings_bp.get("")
@jwt_required()
def get_settings():
    return jsonify(get_singleton(SiteSettings).to_public_dict()), 200


@admin_settings_bp.put("")
@jwt_required()
def update_settings():
    data = site_settings_schema.load(request.get_json(silent=True) or {}, partial=True)
    settings = update_singleton(SiteSettings, data)
    return jsonify(settings.to_public_dict()), 200

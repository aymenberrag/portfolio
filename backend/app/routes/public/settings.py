from flask import Blueprint, jsonify

from app.models.site_settings import SiteSettings
from app.services.singleton_service import get_singleton

public_settings_bp = Blueprint("public_settings", __name__)


@public_settings_bp.get("")
def get_settings():
    return jsonify(get_singleton(SiteSettings).to_public_dict()), 200

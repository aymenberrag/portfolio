from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

from app.models.profile import Profile
from app.schemas.profile import profile_schema
from app.services.singleton_service import get_singleton, update_singleton

admin_profile_bp = Blueprint("admin_profile", __name__)


@admin_profile_bp.get("")
@jwt_required()
def get_profile():
    return jsonify(get_singleton(Profile).to_public_dict()), 200


@admin_profile_bp.put("")
@jwt_required()
def update_profile():
    data = profile_schema.load(request.get_json(silent=True) or {}, partial=True)
    profile = update_singleton(Profile, data)
    return jsonify(profile.to_public_dict()), 200

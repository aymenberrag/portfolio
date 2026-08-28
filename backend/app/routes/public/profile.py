from flask import Blueprint, jsonify

from app.models.profile import Profile
from app.services.singleton_service import get_singleton

public_profile_bp = Blueprint("public_profile", __name__)


@public_profile_bp.get("")
def get_profile():
    return jsonify(get_singleton(Profile).to_public_dict()), 200

from flask import Blueprint, jsonify, request
from flask_jwt_extended import (
    get_jwt_identity,
    jwt_required,
    set_refresh_cookies,
    unset_jwt_cookies,
)

from app.extensions import limiter
from app.schemas.auth import login_schema
from app.services.auth_service import authenticate, get_active_user, issue_access_token

auth_bp = Blueprint("admin_auth", __name__)


@auth_bp.post("/login")
@limiter.limit("5 per minute; 20 per hour")
def login():
    payload = login_schema.load(request.get_json(silent=True) or {})
    user, access_token, refresh_token = authenticate(payload["email"], payload["password"])

    response = jsonify({"user": user.to_public_dict(), "accessToken": access_token})
    # Refresh token: httpOnly cookie, scoped to /api/admin/auth/refresh only
    # (see JWT_REFRESH_COOKIE_PATH). Never present in the JSON body.
    set_refresh_cookies(response, refresh_token)
    return response, 200


@auth_bp.post("/refresh")
@jwt_required(refresh=True)
@limiter.limit("30 per hour")
def refresh():
    identity = get_jwt_identity()
    if not get_active_user(identity):
        return jsonify({"error": "Account no longer active."}), 401
    return jsonify({"accessToken": issue_access_token(identity)}), 200


@auth_bp.post("/logout")
def logout():
    response = jsonify({"loggedOut": True})
    unset_jwt_cookies(response)
    return response, 200


@auth_bp.get("/me")
@jwt_required()
def me():
    identity = get_jwt_identity()
    user = get_active_user(identity)
    if not user:
        return jsonify({"error": "Not authenticated."}), 401
    return jsonify({"user": user.to_public_dict()}), 200

from flask import Blueprint, jsonify

from app.services import crud_service


def build_public_list_blueprint(*, name: str, model) -> Blueprint:
    """
    The public counterpart to build_admin_crud_blueprint: read-only,
    unauthenticated, and filtered to published items only. This is what
    the React frontend actually fetches for the live site.
    """
    bp = Blueprint(f"public_{name}", __name__)

    @bp.get("")
    def list_items():
        items = crud_service.list_all(model, published_only=True)
        return jsonify([item.to_public_dict() for item in items]), 200

    return bp

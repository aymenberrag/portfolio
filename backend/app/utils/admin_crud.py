from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required
from marshmallow import Schema

from app.services import crud_service


def build_admin_crud_blueprint(
    *,
    name: str,
    model,
    schema: Schema,
    serializer: str = "to_admin_dict",
    supports_reorder: bool = True,
) -> Blueprint:
    """
    Every admin-managed content type (Project, Skill, Experience, ...)
    needs the same five operations. Rather than hand-writing that
    boilerplate eight times, this factory builds it once from a model +
    a marshmallow schema, and every admin endpoint still independently
    requires a valid access token via @jwt_required() — there's no
    "trust the frontend" shortcut here, just less repetition.
    """
    bp = Blueprint(f"admin_{name}", __name__)

    def serialize(item):
        return getattr(item, serializer)()

    @bp.get("")
    @jwt_required()
    def list_items():
        items = crud_service.list_all(model)
        return jsonify([serialize(item) for item in items]), 200

    @bp.post("")
    @jwt_required()
    def create_item():
        data = schema.load(request.get_json(silent=True) or {})
        item = crud_service.create(model, data)
        return jsonify(serialize(item)), 201

    @bp.get("/<int:item_id>")
    @jwt_required()
    def get_item(item_id: int):
        item = crud_service.get_or_404(model, item_id)
        return jsonify(serialize(item)), 200

    @bp.put("/<int:item_id>")
    @jwt_required()
    def update_item(item_id: int):
        data = schema.load(request.get_json(silent=True) or {}, partial=True)
        item = crud_service.update(model, item_id, data)
        return jsonify(serialize(item)), 200

    @bp.delete("/<int:item_id>")
    @jwt_required()
    def delete_item(item_id: int):
        crud_service.delete(model, item_id)
        return "", 204

    if supports_reorder:

        @bp.post("/reorder")
        @jwt_required()
        def reorder_items():
            body = request.get_json(silent=True) or {}
            ordered_ids = body.get("orderedIds")
            if not isinstance(ordered_ids, list) or not all(isinstance(i, int) for i in ordered_ids):
                return jsonify({"error": "orderedIds must be a list of integers."}), 400
            crud_service.reorder(model, ordered_ids)
            return jsonify({"reordered": True}), 200

    return bp

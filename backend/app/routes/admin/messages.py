from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required

from app.services import message_service

admin_messages_bp = Blueprint("admin_messages", __name__)


def _parse_int(raw: str | None, default: int) -> int:
    try:
        return int(raw) if raw is not None else default
    except ValueError:
        return default


@admin_messages_bp.get("")
@jwt_required()
def list_messages():
    page = _parse_int(request.args.get("page"), 1)
    per_page = _parse_int(request.args.get("perPage"), message_service.DEFAULT_PER_PAGE)
    include_archived = request.args.get("archived", "false").lower() == "true"

    result = message_service.list_messages(
        page=page, per_page=per_page, include_archived=include_archived
    )
    return (
        jsonify(
            {
                "items": [m.to_admin_summary_dict() for m in result["items"]],
                "page": result["page"],
                "perPage": result["perPage"],
                "total": result["total"],
                "totalPages": result["totalPages"],
                "unreadCount": message_service.count_unread(),
            }
        ),
        200,
    )


@admin_messages_bp.get("/unread-count")
@jwt_required()
def unread_count():
    return jsonify({"unreadCount": message_service.count_unread()}), 200


@admin_messages_bp.get("/<int:message_id>")
@jwt_required()
def get_message(message_id: int):
    # Opening a message marks it read — this is the one GET in the API
    # with a side effect, and it's deliberate: it mirrors what "opening
    # an email" means in every inbox UI the admin has ever used.
    message = message_service.get_and_mark_read(message_id)
    return jsonify(message.to_admin_detail_dict()), 200


@admin_messages_bp.patch("/<int:message_id>/read")
@jwt_required()
def mark_read(message_id: int):
    message = message_service.set_read_status(message_id, True)
    return jsonify(message.to_admin_detail_dict()), 200


@admin_messages_bp.patch("/<int:message_id>/unread")
@jwt_required()
def mark_unread(message_id: int):
    message = message_service.set_read_status(message_id, False)
    return jsonify(message.to_admin_detail_dict()), 200


@admin_messages_bp.patch("/<int:message_id>/archive")
@jwt_required()
def archive_message(message_id: int):
    message = message_service.set_archived_status(message_id, True)
    return jsonify(message.to_admin_detail_dict()), 200


@admin_messages_bp.patch("/<int:message_id>/unarchive")
@jwt_required()
def unarchive_message(message_id: int):
    message = message_service.set_archived_status(message_id, False)
    return jsonify(message.to_admin_detail_dict()), 200


@admin_messages_bp.patch("/<int:message_id>/replied")
@jwt_required()
def mark_replied(message_id: int):
    message = message_service.mark_replied(message_id)
    return jsonify(message.to_admin_detail_dict()), 200


@admin_messages_bp.delete("/<int:message_id>")
@jwt_required()
def delete_message(message_id: int):
    message_service.delete_message(message_id)
    return "", 204

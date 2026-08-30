from flask import Blueprint, jsonify, request

from app.extensions import limiter
from app.schemas.contact import contact_schema
from app.services.contact_service import save_contact_message

contact_bp = Blueprint("contact", __name__)


@contact_bp.post("/contact")
@limiter.limit("5 per hour")
def submit_contact():
    payload = contact_schema.load(request.get_json(silent=True) or {})

    # Honeypot tripped: return a success-shaped response so the bot
    # doesn't learn anything, but never touch the database.
    if payload.get("company_website"):
        return jsonify({"id": 0, "received_at": "accepted"}), 201

    record = save_contact_message(
        name=payload["name"],
        email=payload["email"],
        subject=payload.get("subject", ""),
        message=payload["message"],
        ip=request.headers.get("X-Forwarded-For", request.remote_addr),
    )
    return jsonify(record.to_public_dict()), 201

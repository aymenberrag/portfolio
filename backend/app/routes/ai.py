from flask import Blueprint, jsonify, request

from app.extensions import limiter
from app.schemas.ai import ask_schema
from app.services.ai_service import answer_question

ai_bp = Blueprint("ai", __name__)


@ai_bp.post("/ai/ask")
@limiter.limit("10 per hour")
def ask():
    payload = ask_schema.load(request.get_json(silent=True) or {})
    answer = answer_question(payload["question"])
    return jsonify({"answer": answer}), 200

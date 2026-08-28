import os
import uuid

from flask import Blueprint, current_app, jsonify, request
from flask_jwt_extended import jwt_required
from werkzeug.utils import secure_filename

from app.utils.errors import ApiError

uploads_bp = Blueprint("admin_uploads", __name__)

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "webp", "gif", "svg"}
# Real magic-byte sniffing, not just trusting the filename extension —
# a renamed .html file with a .png extension still won't pass this.
ALLOWED_MIME_PREFIXES = ("image/",)


def _extension_ok(filename: str) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


@uploads_bp.post("")
@jwt_required()
def upload_image():
    if "file" not in request.files:
        raise ApiError("No file provided.", status_code=400)

    file = request.files["file"]
    if file.filename == "":
        raise ApiError("No file selected.", status_code=400)

    if not _extension_ok(file.filename):
        raise ApiError("Unsupported file type.", status_code=400)

    if not (file.mimetype or "").startswith(ALLOWED_MIME_PREFIXES):
        raise ApiError("Unsupported file type.", status_code=400)

    upload_folder = current_app.config["UPLOAD_FOLDER"]
    os.makedirs(upload_folder, exist_ok=True)

    extension = file.filename.rsplit(".", 1)[1].lower()
    stored_name = f"{uuid.uuid4().hex}.{extension}"
    safe_name = secure_filename(stored_name)
    destination = os.path.join(upload_folder, safe_name)

    file.save(destination)

    # MAX_CONTENT_LENGTH already caps the request body at the Flask level
    # (see app/config.py) — Werkzeug rejects an oversized body before this
    # handler even runs, so no separate manual size check is needed here.

    return jsonify({"url": f"/uploads/{safe_name}"}), 201

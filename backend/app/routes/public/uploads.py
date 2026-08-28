from flask import Blueprint, current_app, send_from_directory

uploads_serve_bp = Blueprint("uploads_serve", __name__)


@uploads_serve_bp.get("/uploads/<path:filename>")
def serve_upload(filename: str):
    # send_from_directory rejects path traversal (../) on Werkzeug's side,
    # and filenames were generated server-side (uuid4 hex) at upload time
    # rather than taken from user input, so this never serves an
    # attacker-chosen path.
    return send_from_directory(current_app.config["UPLOAD_FOLDER"], filename)

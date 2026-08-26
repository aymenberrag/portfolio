"""
Central error handling.

The rule: no response body — success or failure — ever contains a stack
trace, a file path, a SQL fragment, or a config value. Flask's own DEBUG
mode is the only thing allowed to show that, and only ever in local dev.
"""

import logging

from flask import Flask, jsonify
from marshmallow import ValidationError
from werkzeug.exceptions import HTTPException

logger = logging.getLogger("portfolio_api")


class ApiError(Exception):
    """Raise this for any expected, user-facing failure inside a route."""

    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def register_error_handlers(app: Flask) -> None:
    @app.errorhandler(ApiError)
    def handle_api_error(err: ApiError):
        return jsonify({"error": err.message}), err.status_code

    @app.errorhandler(ValidationError)
    def handle_validation_error(err: ValidationError):
        # err.messages is a dict of field -> [problems]; safe to return as-is,
        # it only ever describes the caller's own input.
        return jsonify({"error": "Invalid input", "fields": err.messages}), 400

    @app.errorhandler(HTTPException)
    def handle_http_exception(err: HTTPException):
        return jsonify({"error": err.description or err.name}), err.code or 500

    @app.errorhandler(Exception)
    def handle_unexpected_error(err: Exception):
        # Log the real detail server-side, return a generic message to the
        # client. This is the one place we deliberately never re-raise.
        logger.exception("Unhandled exception while processing request")
        return jsonify({"error": "Internal server error"}), 500

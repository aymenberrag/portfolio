from datetime import datetime, timezone

from flask_jwt_extended import create_access_token, create_refresh_token

from app.extensions import db
from app.models.user import User
from app.utils.errors import ApiError


def authenticate(email: str, password: str) -> tuple[User, str, str]:
    """
    Verify credentials and mint a fresh token pair.

    Deliberately returns the same generic error whether the email doesn't
    exist or the password is wrong — distinguishing the two lets an
    attacker enumerate valid admin emails.
    """
    user = db.session.query(User).filter_by(email=email.strip().lower()).first()

    if not user or not user.is_active or not user.check_password(password):
        raise ApiError("Invalid email or password.", status_code=401)

    user.last_login_at = datetime.now(timezone.utc)
    db.session.commit()

    access_token = create_access_token(identity=str(user.id))
    refresh_token = create_refresh_token(identity=str(user.id))
    return user, access_token, refresh_token


def issue_access_token(user_id: str) -> str:
    return create_access_token(identity=user_id)


def get_active_user(user_id: str) -> User | None:
    user = db.session.get(User, int(user_id))
    if not user or not user.is_active:
        return None
    return user

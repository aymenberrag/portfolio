import pytest

from app import create_app
from app.extensions import db as _db
from app.models.user import User


@pytest.fixture
def app():
    application = create_app("testing")
    with application.app_context():
        _db.create_all()
        yield application
        _db.session.remove()
        _db.drop_all()


@pytest.fixture
def client(app):
    return app.test_client()


@pytest.fixture
def admin_user(app):
    with app.app_context():
        user = User(email="admin@example.com")
        user.set_password("a-very-secure-password-123")
        _db.session.add(user)
        _db.session.commit()
        return user.id


@pytest.fixture
def auth_headers(client, admin_user):
    """Log in and return an Authorization header carrying a real access token."""
    res = client.post(
        "/api/admin/auth/login",
        json={"email": "admin@example.com", "password": "a-very-secure-password-123"},
    )
    assert res.status_code == 200
    token = res.get_json()["accessToken"]
    return {"Authorization": f"Bearer {token}"}

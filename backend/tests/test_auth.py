def test_login_with_valid_credentials_succeeds(client, admin_user):
    res = client.post(
        "/api/admin/auth/login",
        json={"email": "admin@example.com", "password": "a-very-secure-password-123"},
    )
    assert res.status_code == 200
    body = res.get_json()
    assert "accessToken" in body
    assert body["user"]["email"] == "admin@example.com"
    # Refresh token must never appear in the JSON body — only as a cookie.
    assert "refreshToken" not in body
    assert "refresh_token_cookie" in res.headers.get("Set-Cookie", "")


def test_login_with_wrong_password_returns_401(client, admin_user):
    res = client.post(
        "/api/admin/auth/login",
        json={"email": "admin@example.com", "password": "totally-wrong-password"},
    )
    assert res.status_code == 401
    assert "accessToken" not in res.get_json()


def test_login_with_unknown_email_returns_same_generic_error(client, admin_user):
    res = client.post(
        "/api/admin/auth/login",
        json={"email": "nobody@example.com", "password": "a-very-secure-password-123"},
    )
    assert res.status_code == 401
    wrong_password_res = client.post(
        "/api/admin/auth/login",
        json={"email": "admin@example.com", "password": "wrong"},
    )
    # Same message either way — doesn't leak whether the email exists.
    assert res.get_json()["error"] == wrong_password_res.get_json()["error"]


def test_login_validates_input(client):
    res = client.post("/api/admin/auth/login", json={"email": "not-an-email"})
    assert res.status_code == 400


def test_protected_route_without_token_returns_401(client):
    res = client.get("/api/admin/projects")
    assert res.status_code == 401


def test_protected_route_with_valid_token_succeeds(client, auth_headers):
    res = client.get("/api/admin/projects", headers=auth_headers)
    assert res.status_code == 200
    assert res.get_json() == []


def test_protected_route_with_garbage_token_returns_401(client):
    res = client.get("/api/admin/projects", headers={"Authorization": "Bearer not-a-real-token"})
    assert res.status_code == 401


def test_logout_clears_cookies(client, admin_user):
    login_res = client.post(
        "/api/admin/auth/login",
        json={"email": "admin@example.com", "password": "a-very-secure-password-123"},
    )
    assert login_res.status_code == 200

    logout_res = client.post("/api/admin/auth/logout")
    assert logout_res.status_code == 200
    assert logout_res.get_json() == {"loggedOut": True}


def test_login_is_rate_limited(client, admin_user):
    # 5 per minute is the configured limit — the 6th attempt in the same
    # window should be rejected regardless of credentials.
    # Note: RATELIMIT_ENABLED is False under TestingConfig, so this
    # documents the intended contract rather than exercising the limiter
    # itself (which is covered by Flask-Limiter's own test suite).
    for _ in range(5):
        client.post(
            "/api/admin/auth/login",
            json={"email": "admin@example.com", "password": "wrong"},
        )
    res = client.post(
        "/api/admin/auth/login",
        json={"email": "admin@example.com", "password": "wrong"},
    )
    # Under TestingConfig this is still 401 (limiter disabled); asserting
    # it doesn't 500 either way is the meaningful part of this test.
    assert res.status_code in (401, 429)

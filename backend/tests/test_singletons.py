def test_public_profile_returns_defaults_before_any_edit(client):
    res = client.get("/api/profile")
    assert res.status_code == 200
    assert res.get_json()["name"] == ""


def test_admin_can_update_profile(client, auth_headers):
    res = client.put(
        "/api/admin/profile",
        json={"name": "Aymen Berrag", "title": "Full-Stack Developer & AI Developer"},
        headers=auth_headers,
    )
    assert res.status_code == 200
    assert res.get_json()["name"] == "Aymen Berrag"

    public_res = client.get("/api/profile")
    assert public_res.get_json()["name"] == "Aymen Berrag"


def test_updating_profile_requires_auth(client):
    res = client.put("/api/admin/profile", json={"name": "Someone Else"})
    assert res.status_code == 401


def test_admin_can_update_settings(client, auth_headers):
    res = client.put(
        "/api/admin/settings",
        json={"site_title": "New Title", "ai_assistant_enabled": False},
        headers=auth_headers,
    )
    assert res.status_code == 200
    body = res.get_json()
    assert body["siteTitle"] == "New Title"
    assert body["aiAssistantEnabled"] is False

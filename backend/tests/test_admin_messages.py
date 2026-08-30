from app.extensions import db
from app.models.contact_message import ContactMessage


def _submit(client, **overrides):
    payload = {
        "name": "Jordan Recruiter",
        "email": "jordan@example.com",
        "subject": "Project inquiry",
        "message": "I would like to work with you on a project together.",
    }
    payload.update(overrides)
    return client.post("/api/contact", json=payload)


# --- Auth boundary -----------------------------------------------------


def test_list_messages_requires_auth(client):
    res = client.get("/api/admin/messages")
    assert res.status_code == 401


def test_get_message_requires_auth(client, app):
    _submit(client)
    with app.app_context():
        message_id = db.session.query(ContactMessage).first().id
    res = client.get(f"/api/admin/messages/{message_id}")
    assert res.status_code == 401


def test_mark_read_requires_auth(client, app):
    _submit(client)
    with app.app_context():
        message_id = db.session.query(ContactMessage).first().id
    res = client.patch(f"/api/admin/messages/{message_id}/read")
    assert res.status_code == 401


def test_delete_message_requires_auth(client, app):
    _submit(client)
    with app.app_context():
        message_id = db.session.query(ContactMessage).first().id
    res = client.delete(f"/api/admin/messages/{message_id}")
    assert res.status_code == 401


def test_public_endpoint_never_exposes_message_contents(client):
    res = _submit(client)
    body = res.get_json()
    # Only an id + timestamp — never the message body, email, or any
    # other submitter's data.
    assert set(body.keys()) == {"id", "received_at"}


# --- Listing / pagination -----------------------------------------------


def test_list_messages_returns_newest_first(client, auth_headers):
    _submit(client, message="First message sent, should end up last in the list.")
    _submit(client, message="Second message sent, should end up first in the list.")

    res = client.get("/api/admin/messages", headers=auth_headers)
    assert res.status_code == 200
    body = res.get_json()
    assert len(body["items"]) == 2
    assert "Second" in body["items"][0]["preview"]
    assert "First" in body["items"][1]["preview"]


def test_list_messages_includes_pagination_metadata(client, auth_headers):
    for i in range(3):
        _submit(client, email=f"person{i}@example.com")

    res = client.get("/api/admin/messages?perPage=2&page=1", headers=auth_headers)
    body = res.get_json()
    assert body["total"] == 3
    assert body["perPage"] == 2
    assert body["totalPages"] == 2
    assert len(body["items"]) == 2

    second_page = client.get("/api/admin/messages?perPage=2&page=2", headers=auth_headers).get_json()
    assert len(second_page["items"]) == 1


def test_archived_messages_excluded_by_default(client, auth_headers, app):
    _submit(client)
    with app.app_context():
        message_id = db.session.query(ContactMessage).first().id

    client.patch(f"/api/admin/messages/{message_id}/archive", headers=auth_headers)

    default_list = client.get("/api/admin/messages", headers=auth_headers).get_json()
    assert default_list["total"] == 0

    with_archived = client.get("/api/admin/messages?archived=true", headers=auth_headers).get_json()
    assert with_archived["total"] == 1


# --- Read / unread -------------------------------------------------------


def test_opening_a_message_marks_it_read(client, auth_headers, app):
    _submit(client)
    with app.app_context():
        message_id = db.session.query(ContactMessage).first().id

    detail = client.get(f"/api/admin/messages/{message_id}", headers=auth_headers).get_json()
    assert detail["isRead"] is True


def test_mark_unread_then_read_round_trip(client, auth_headers, app):
    _submit(client)
    with app.app_context():
        message_id = db.session.query(ContactMessage).first().id

    # Opening it marks it read.
    client.get(f"/api/admin/messages/{message_id}", headers=auth_headers)

    unread_res = client.patch(f"/api/admin/messages/{message_id}/unread", headers=auth_headers)
    assert unread_res.status_code == 200
    assert unread_res.get_json()["isRead"] is False

    read_res = client.patch(f"/api/admin/messages/{message_id}/read", headers=auth_headers)
    assert read_res.get_json()["isRead"] is True


def test_unread_count_reflects_actual_state(client, auth_headers):
    _submit(client, email="a@example.com")
    _submit(client, email="b@example.com")

    res = client.get("/api/admin/messages/unread-count", headers=auth_headers)
    assert res.get_json()["unreadCount"] == 2

    items = client.get("/api/admin/messages", headers=auth_headers).get_json()["items"]
    client.get(f"/api/admin/messages/{items[0]['id']}", headers=auth_headers)

    res = client.get("/api/admin/messages/unread-count", headers=auth_headers)
    assert res.get_json()["unreadCount"] == 1


# --- Archive / delete / reply --------------------------------------------


def test_archive_and_unarchive(client, auth_headers, app):
    _submit(client)
    with app.app_context():
        message_id = db.session.query(ContactMessage).first().id

    archived = client.patch(f"/api/admin/messages/{message_id}/archive", headers=auth_headers)
    assert archived.get_json()["isArchived"] is True

    unarchived = client.patch(f"/api/admin/messages/{message_id}/unarchive", headers=auth_headers)
    assert unarchived.get_json()["isArchived"] is False


def test_mark_replied_sets_timestamp(client, auth_headers, app):
    _submit(client)
    with app.app_context():
        message_id = db.session.query(ContactMessage).first().id

    res = client.patch(f"/api/admin/messages/{message_id}/replied", headers=auth_headers)
    body = res.get_json()
    assert body["isReplied"] is True
    assert body["repliedAt"] is not None


def test_delete_message_removes_it(client, auth_headers, app):
    _submit(client)
    with app.app_context():
        message_id = db.session.query(ContactMessage).first().id

    delete_res = client.delete(f"/api/admin/messages/{message_id}", headers=auth_headers)
    assert delete_res.status_code == 204

    with app.app_context():
        assert db.session.query(ContactMessage).count() == 0

    get_res = client.get(f"/api/admin/messages/{message_id}", headers=auth_headers)
    assert get_res.status_code == 404


def test_get_nonexistent_message_returns_404_not_500(client, auth_headers):
    res = client.get("/api/admin/messages/999999", headers=auth_headers)
    assert res.status_code == 404
    assert res.get_json()["error"]


# --- Input safety (defense in depth beyond the public-route tests) ------


def test_very_long_message_is_rejected(client):
    res = _submit(client, message="x" * 5000)
    assert res.status_code == 400


def test_invalid_email_is_rejected(client):
    res = _submit(client, email="not-an-email")
    assert res.status_code == 400

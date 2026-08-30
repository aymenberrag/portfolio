from app.extensions import db
from app.models.contact_message import ContactMessage


def test_submission_with_subject_is_persisted(client, app):
    res = client.post(
        "/api/contact",
        json={
            "name": "Jordan Recruiter",
            "email": "jordan@example.com",
            "subject": "Project inquiry",
            "message": "I would like to work with you on a project.",
        },
    )
    assert res.status_code == 201
    with app.app_context():
        saved = db.session.query(ContactMessage).first()
        assert saved.subject == "Project inquiry"


def test_submission_without_subject_defaults_to_empty_string(client, app):
    res = client.post(
        "/api/contact",
        json={
            "name": "Jordan Recruiter",
            "email": "jordan@example.com",
            "message": "No subject provided on purpose.",
        },
    )
    assert res.status_code == 201
    with app.app_context():
        saved = db.session.query(ContactMessage).first()
        assert saved.subject == ""


def test_new_messages_are_unread_and_unarchived_by_default(client, app):
    res = client.post(
        "/api/contact",
        json={"name": "Jordan", "email": "jordan@example.com", "message": "A fresh message."},
    )
    assert res.status_code == 201
    with app.app_context():
        saved = db.session.query(ContactMessage).first()
        assert saved.is_read is False
        assert saved.is_archived is False
        assert saved.is_replied is False


def test_valid_submission_is_persisted(client, app):
    res = client.post(
        "/api/contact",
        json={
            "name": "Jordan Recruiter",
            "email": "jordan@example.com",
            "message": "Loved the architecture diagram, let's talk.",
        },
    )
    assert res.status_code == 201
    body = res.get_json()
    assert "id" in body and body["id"] != 0
    assert "received_at" in body

    with app.app_context():
        assert db.session.query(ContactMessage).count() == 1
        saved = db.session.query(ContactMessage).first()
        assert saved.email == "jordan@example.com"


def test_missing_fields_return_400_with_field_errors(client):
    res = client.post("/api/contact", json={"name": "A"})
    assert res.status_code == 400
    body = res.get_json()
    assert "fields" in body
    assert "email" in body["fields"]
    assert "message" in body["fields"]


def test_message_too_short_is_rejected(client):
    res = client.post(
        "/api/contact",
        json={"name": "Jordan", "email": "jordan@example.com", "message": "hi"},
    )
    assert res.status_code == 400
    assert "message" in res.get_json()["fields"]


def test_invalid_email_is_rejected(client):
    res = client.post(
        "/api/contact",
        json={"name": "Jordan", "email": "not-an-email", "message": "A real message here."},
    )
    assert res.status_code == 400
    assert "email" in res.get_json()["fields"]


def test_honeypot_field_silently_drops_submission(client, app):
    res = client.post(
        "/api/contact",
        json={
            "name": "Bot",
            "email": "bot@example.com",
            "message": "This is an automated bot submission.",
            "company_website": "https://spam.example.com",
        },
    )
    # Looks like success to the bot...
    assert res.status_code == 201
    # ...but nothing was actually written to the database.
    with app.app_context():
        assert db.session.query(ContactMessage).count() == 0


def test_html_in_message_is_stored_verbatim_not_executed(client, app):
    """
    The API itself doesn't need to sanitize HTML — it never renders
    output as HTML. The React frontend is responsible for safe rendering.
    This test just confirms the ORM stores the raw string as data, not
    markup, and nothing server-side attempts to interpret it.
    """
    payload_message = "<script>alert('xss')</script> nice site by the way"
    res = client.post(
        "/api/contact",
        json={"name": "Jordan", "email": "jordan@example.com", "message": payload_message},
    )
    assert res.status_code == 201
    with app.app_context():
        saved = db.session.query(ContactMessage).first()
        assert saved.message == payload_message


def test_sql_injection_style_input_is_treated_as_plain_data(client, app):
    injection_attempt = "'; DROP TABLE contact_messages; --"
    res = client.post(
        "/api/contact",
        json={
            "name": injection_attempt,
            "email": "jordan@example.com",
            "message": "Testing injection safety of the name field.",
        },
    )
    assert res.status_code == 201
    with app.app_context():
        # Table still exists and the string was stored as inert data.
        saved = db.session.query(ContactMessage).first()
        assert saved.name == injection_attempt
        assert db.session.query(ContactMessage).count() == 1

def test_question_too_short_is_rejected(client):
    res = client.post("/api/ai/ask", json={"question": "hi"})
    assert res.status_code == 400
    assert "question" in res.get_json()["fields"]


def test_missing_api_key_returns_503(client, app):
    # TestingConfig never sets ANTHROPIC_API_KEY, so the service should
    # fail gracefully rather than raising or leaking a stack trace.
    res = client.post("/api/ai/ask", json={"question": "What backend does he use?"})
    assert res.status_code == 503
    assert res.get_json()["error"]


def test_answer_is_returned_when_provider_succeeds(client, app, monkeypatch):
    app.config["ANTHROPIC_API_KEY"] = "test-key"

    class FakeBlock:
        type = "text"
        text = "Aymen builds with React on the frontend and Flask on the backend."

    class FakeResponse:
        content = [FakeBlock()]

    class FakeMessages:
        def create(self, **kwargs):
            return FakeResponse()

    class FakeClient:
        def __init__(self, api_key):
            self.messages = FakeMessages()

    import anthropic

    monkeypatch.setattr(anthropic, "Anthropic", FakeClient)

    res = client.post("/api/ai/ask", json={"question": "What stack does he use?"})
    assert res.status_code == 200
    assert "Flask" in res.get_json()["answer"]

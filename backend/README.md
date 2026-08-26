# Backend — Flask API

A layered Flask API: `routes` (HTTP boundary) → `schemas` (validation) →
`services` (business logic) → `models` (persistence). Routes never touch
SQLAlchemy directly, and services never touch `request` or `flask.jsonify` —
that separation is what keeps this testable without spinning up a server.

```
app/
├── __init__.py        # create_app() factory — every extension wired here
├── config.py           # Dev / Testing / Production config classes
├── extensions.py       # Unbound db / migrate / cors / limiter / talisman
├── routes/              # HTTP boundary — parses request, calls a service, returns JSON
├── schemas/              # marshmallow validation — the only place input is trusted
├── services/              # Business logic, persistence, the AI provider call
├── models/                 # SQLAlchemy models
└── utils/errors.py          # Central error handlers — never leak internals
```

## Local setup

```bash
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env        # then fill in SECRET_KEY, etc.

export FLASK_APP=run.py
flask db upgrade             # creates the local SQLite dev.db
python run.py                 # http://127.0.0.1:5000
```

Run the tests:

```bash
pytest -v
```

## Why these security choices

- **No `SELECT *` trust of input.** Every route body goes through a
  marshmallow schema before touching a service. `app/utils/errors.py`
  turns a `ValidationError` into a structured `400` automatically.
- **CORS is an explicit allow-list**, read from `CORS_ORIGINS` — never
  `*`. Set it to your real deployed frontend origin per environment.
- **Flask-Talisman** sets HSTS, a strict Content-Security-Policy
  (`default-src 'none'` — this API only ever returns JSON, so nothing
  needs to be allowed), and forces HTTPS in anything but local dev.
- **Flask-Limiter** rate-limits `/api/contact` (5/hour) and `/api/ai/ask`
  (10/hour) per IP, on top of a sane default across the whole API.
- **Errors never leak internals.** The catch-all handler logs the real
  exception server-side and returns a generic `Internal server error` to
  the client — no stack trace, path, or query ever reaches a response.
- **The AI provider key lives in exactly one file**,
  `app/services/ai_service.py`. No route, schema, or model ever imports
  `anthropic` or reads `ANTHROPIC_API_KEY` — that keeps the credential
  surface area auditable in one place.
- **No authentication system** is included, on purpose — this API has no
  user accounts yet. `SECRET_KEY` is still required and used for session
  signing / CSRF-adjacent needs Flask reserves it for, and the config
  layer is deliberately shaped so a proper JWT or session-auth module can
  be dropped in behind an `/api/admin` blueprint later without touching
  anything else.

## Adding a new endpoint

1. Add a marshmallow schema in `app/schemas/`.
2. Add the actual logic in `app/services/` — it should not import
   anything from `flask` except `current_app` if it needs config.
3. Add a thin route in `app/routes/` that loads the schema, calls the
   service, and returns `jsonify(...)`.
4. Register the blueprint in `app/routes/__init__.py`.
5. Add a model + migration if it needs new persistence:
   `flask db migrate -m "..."` then `flask db upgrade`.

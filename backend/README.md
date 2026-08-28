# Backend — Flask API

A layered Flask API: `routes` (HTTP boundary) → `schemas` (validation) →
`services` (business logic) → `models` (persistence). Routes never touch
SQLAlchemy directly, and services never touch `request` or `flask.jsonify` —
that separation is what keeps this testable without spinning up a server.

```
app/
├── __init__.py           # create_app() factory — every extension wired here
├── config.py               # Dev / Testing / Production config classes
├── extensions.py            # Unbound db / migrate / cors / limiter / talisman / jwt
├── cli.py                    # `flask create-admin`, `flask seed-demo-content`
├── routes/
│   ├── admin/                  # JWT-protected — auth, profile, settings, uploads
│   └── public/                   # Unauthenticated reads — profile, settings, uploads
├── schemas/                       # marshmallow validation — the only place input is trusted
├── services/                       # Business logic, persistence, the AI provider call
├── models/                          # SQLAlchemy models
└── utils/
    ├── errors.py                     # Central error handlers — never leak internals
    ├── admin_crud.py                  # Generic protected CRUD blueprint factory
    └── public_crud.py                  # Generic read-only public blueprint factory
```

## The CMS layer

Six content types — Projects, Skills, Experience, Education, Services,
Social links — are plain orderable/publishable lists with near-identical
CRUD needs. Rather than hand-writing eight copies of create/read/update
/delete/reorder, `app/utils/admin_crud.py` builds a full protected
blueprint from just a model + a marshmallow schema; `app/routes/__init__.py`
drives both the admin and public blueprints for all six off one table:

```python
_CRUD_RESOURCES = [
    ("projects", Project, project_schema),
    ("skills", Skill, skill_schema),
    ...
]
```

Profile and SiteSettings are different in kind — singletons, not lists —
so they get their own small routes (`app/routes/admin/profile.py`,
`settings.py`) backed by `app/services/singleton_service.py`
(get-or-create against a fixed `id=1` row).

Every admin route still independently requires a valid JWT via
`@jwt_required()` inside the route itself — the generic factory doesn't
change that, it just avoids re-typing it eight times.

## Admin authentication

- **Access token**: short-lived (15 min), returned in the login response
  body. The frontend keeps it in memory only — never localStorage, never
  a JS-readable cookie.
- **Refresh token**: 7-day httpOnly cookie, scoped to
  `/api/admin/auth/refresh` only (`JWT_REFRESH_COOKIE_PATH`). JavaScript
  can never read it.
- **CSRF**: flask-jwt-extended's built-in double-submit cookie
  (`JWT_COOKIE_CSRF_PROTECT`) — a second, JS-readable cookie whose value
  must be echoed back in an `X-CSRF-Token` header on refresh/logout.
- **No signup route.** The only way to create an admin account is the
  `flask create-admin` CLI command — see below.

## Local setup

```bash
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env        # then fill in SECRET_KEY, JWT_SECRET_KEY, etc.

export FLASK_APP=run.py
flask db upgrade                # creates the local SQLite dev.db
flask create-admin              # prompts for an admin email/password
flask seed-demo-content         # optional — populates example content
python run.py                    # http://127.0.0.1:5000
```

Run the tests:

```bash
pytest -v
```

## Why these security choices

- **No trust of input.** Every route body goes through a marshmallow
  schema before touching a service. `app/utils/errors.py` turns a
  `ValidationError` into a structured `400` automatically.
- **CORS is an explicit allow-list**, read from `CORS_ORIGINS` — never
  `*`. `supports_credentials=True` is safe specifically *because* the
  origin list is exact, not a wildcard — the refresh cookie depends on it.
- **Flask-Talisman** sets HSTS, a strict Content-Security-Policy
  (`default-src 'none'` — this API only ever returns JSON), and forces
  HTTPS in anything but local dev.
- **Flask-Limiter** rate-limits `/api/contact` (5/hour), `/api/ai/ask`
  (10/hour), and `/api/admin/auth/login` (5/minute, 20/hour) per IP.
- **Errors never leak internals.** The catch-all handler logs the real
  exception server-side and returns a generic `Internal server error` to
  the client.
- **The AI provider key lives in exactly one file**,
  `app/services/ai_service.py`.
- **Image uploads** are validated by extension and MIME type, saved
  under a server-generated UUID filename (never the client's own
  filename), so there's no path-traversal or overwrite risk.
- **Login errors are generic** — "Invalid email or password" whether the
  email doesn't exist or the password is wrong, so the endpoint can't be
  used to enumerate admin accounts.

## Adding a new endpoint

1. Add a marshmallow schema in `app/schemas/`.
2. Add the actual logic in `app/services/` — it should not import
   anything from `flask` except `current_app` if it needs config.
3. Add a thin route in `app/routes/` that loads the schema, calls the
   service, and returns `jsonify(...)`.
4. Register the blueprint in `app/routes/__init__.py`.
5. Add a model + migration if it needs new persistence:
   `flask db migrate -m "..."` then `flask db upgrade`.

To add a new *CMS-managed list resource* specifically (another
orderable/publishable content type), you only need: a model, a
marshmallow schema, and one line in the `_CRUD_RESOURCES` table in
`app/routes/__init__.py` — the admin CRUD blueprint and the public
read-only blueprint are both generated for you.


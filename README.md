# Portfolio — Aymen Berrag

A full-stack developer portfolio with a real admin CMS behind it: a
React/TypeScript public site and an authenticated `/admin` dashboard,
both talking to the same layered Flask API.

```
React (Vite/TS)  →  REST API  →  Flask  →  SQLAlchemy  →  PostgreSQL
   /  (public)                                ↘
   /admin (JWT-protected)                       AI provider (server-side only)
```

## Structure

```
frontend/     React + TypeScript + Vite + Tailwind — public site + /admin CMS
backend/      Flask API — app factory, blueprints, services, tests (see backend/README.md)
```

## Why it's built this way

- **The public site is fully data-driven.** Projects, skills, experience,
  education, services, social links, profile, and site settings all come
  from the Flask API — adding a project means logging into `/admin` and
  clicking Save, not editing React code.
- **One generic CRUD implementation, not eight.** Both the backend
  (`app/utils/admin_crud.py`) and the frontend
  (`ResourceManagerPage` + per-resource config files) build the
  create/read/update/delete/reorder/publish UI and API for six content
  types from one shared implementation, driven by small config objects.
- **Auth is real, not decorative.** JWT access tokens live in frontend
  memory only; the refresh token is an httpOnly cookie the browser
  controls, not JavaScript. Every admin endpoint independently checks the
  token server-side — the frontend's route guard is just UX.
- **Security is a first-class requirement**: explicit CORS allow-list,
  Flask-Talisman security headers, Flask-Limiter rate limiting (including
  on login), marshmallow input validation, parameterized queries by
  construction, generic error messages that don't leak which admin
  emails exist, and error handlers that never leak a stack trace or
  config value to a client. See `backend/README.md` for specifics.
- **The signature interactive diagram** on the homepage (`#architecture`)
  isn't decoration — it's driven by `frontend/src/data/architecture.ts`
  and shows the same request path and real code described above.

## Local development

Two terminals:

```bash
# Terminal 1 — backend
cd backend
python3 -m venv venv && source venv/bin/activate
pip install -r requirements-dev.txt
cp .env.example .env
export FLASK_APP=run.py
flask db upgrade
flask create-admin              # create your admin login
flask seed-demo-content         # optional — populate example content
python run.py                    # http://127.0.0.1:5000

# Terminal 2 — frontend
cd frontend
npm install
npm run dev                       # http://localhost:5173, proxies /api to :5000
```

Visit `http://localhost:5173` for the public site, or
`http://localhost:5173/admin/login` to manage content.

## Deployment

- **Frontend → Vercel.** Project root `frontend/`. Set `VITE_API_URL` to
  the deployed backend's origin (see `frontend/.env.example`).
- **Backend → Render** (or any Python host). Root `backend/`, start
  command from `Procfile` (`gunicorn run:app`). Set `FLASK_ENV=production`
  plus every variable in `backend/.env.example` — `SECRET_KEY`,
  `JWT_SECRET_KEY` (a *different* random value from `SECRET_KEY`),
  `DATABASE_URL` (managed Postgres), `CORS_ORIGINS` (your Vercel domain,
  exactly), and optionally `ANTHROPIC_API_KEY`.
- **Database → PostgreSQL** (Render Postgres, Supabase, or similar).
  Run `flask db upgrade` as a release step, then `flask create-admin`
  once to create your production login — `Procfile` already wires the
  migration step in for Render.

Nothing sensitive has a working default in production —
`ProductionConfig.validate()` refuses to start the app without
`SECRET_KEY`, `JWT_SECRET_KEY`, and `DATABASE_URL` set.

## Testing

```bash
cd backend && pytest -v          # 32 tests: auth, CRUD lifecycle,
                                   # publish/unpublish visibility,
                                   # reordering, honeypot, injection/XSS safety
cd frontend && npm run build      # tsc -b && vite build
cd frontend && npm run lint       # oxlint
```

## Extending it

- **New project, skill, experience entry, etc.:** log into `/admin` —
  no code changes needed.
- **New CMS-managed list resource:** add a model + marshmallow schema on
  the backend, one line in `_CRUD_RESOURCES`
  (`backend/app/routes/__init__.py`), then one config file + one route
  on the frontend. See both READMEs' "Adding a new..." sections.
- **New non-CRUD API endpoint:** see "Adding a new endpoint" in
  `backend/README.md`.


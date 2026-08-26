# Portfolio — Aymen Berrag

A full-stack developer portfolio, built as a real application rather than
a static template: a React/TypeScript frontend talking to a properly
layered Flask API behind it.

```
React (Vite/TS)  →  REST API  →  Flask  →  SQLAlchemy  →  PostgreSQL
                                     ↘
                                      AI provider (server-side only)
```

## Structure

```
frontend/     React + TypeScript + Vite + Tailwind
backend/      Flask API — app factory, blueprints, services, tests (see backend/README.md)
```

## Why it's built this way

- **Content is data, not markup.** Projects, skills, and social links
  live in `frontend/src/data/*.ts`. Adding a project means editing
  `projects.ts`, not touching a component.
- **The backend is real, not decorative.** `/api/contact` validates,
  rate-limits, and persists to Postgres via a proper migration. `/api/ai/ask`
  demonstrates keeping an LLM provider key entirely server-side — the
  browser never sees it.
- **Security is a first-class requirement**, not an afterthought:
  explicit CORS allow-list, Flask-Talisman security headers,
  Flask-Limiter rate limiting, marshmallow input validation,
  parameterized queries by construction (SQLAlchemy ORM), and error
  handlers that never leak a stack trace or config value to a client.
  See `backend/README.md` for specifics.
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
python run.py                    # http://127.0.0.1:5000

# Terminal 2 — frontend
cd frontend
npm install
npm run dev                       # http://localhost:5173, proxies /api to :5000
```

## Deployment

- **Frontend → Vercel.** Project root `frontend/`. Set `VITE_API_URL` to
  the deployed backend's origin (see `frontend/.env.example`).
- **Backend → Render** (or any Python host). Root `backend/`, start
  command from `Procfile` (`gunicorn run:app`). Set `FLASK_ENV=production`
  plus every variable in `backend/.env.example` — `SECRET_KEY`,
  `DATABASE_URL` (managed Postgres), `CORS_ORIGINS` (your Vercel domain,
  exactly), and optionally `ANTHROPIC_API_KEY`.
- **Database → PostgreSQL** (Render Postgres, Supabase, or similar).
  Run `flask db upgrade` as a release step — `Procfile` already wires
  this in for Render.

Nothing sensitive has a working default in production —
`ProductionConfig.validate()` refuses to start the app without
`SECRET_KEY` and `DATABASE_URL` set.

## Testing

```bash
cd backend && pytest -v          # validation, persistence, honeypot,
                                   # injection/XSS-input safety
cd frontend && npm run build      # tsc -b && vite build
cd frontend && npm run lint       # oxlint
```

## Extending it

- **New project:** add an entry to `frontend/src/data/projects.ts`.
- **New skill:** add an entry to `frontend/src/data/skills.ts`.
- **New API endpoint:** see "Adding a new endpoint" in `backend/README.md`.
- **Admin UI later:** the data layer is already shaped so static project
  data could be swapped for a `/api/projects` endpoint backed by a new
  `Project` model + migration, without changing any component that
  renders a project — they'd just read from a hook instead of the
  static array.

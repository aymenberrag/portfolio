# Frontend — React + TypeScript + Vite + Tailwind

## Structure

```
src/
├── data/           # Static site copy only now (data/site.ts) — content
│                    that used to live here (projects, skills, socials) is
│                    fetched from the API instead; see hooks/usePublicContent.ts
├── components/      # Reusable UI primitives (buttons, cards, nav, footer)
│   └── admin/         # Admin-only primitives: Modal, ConfirmDialog, DataTable,
│                        ResourceForm, ResourceManagerPage, AdminLayout
├── sections/         # Public page sections composed in pages/PublicPortfolio.tsx
├── pages/             # Route-level components (public site + every /admin/* page)
│   └── admin/            # AdminLogin, DashboardHome, ProfilePage, SettingsPage
├── config/             # Per-resource admin config (fields, columns, form<->API mapping)
├── context/             # AuthContext (in-memory access token), ToastContext
├── hooks/                # useReducedMotion, useMagnetic, usePublicContent (API reads)
├── types/                 # content.ts (API response shapes), adminResource.ts
└── lib/                    # api.ts (public client), adminApi.ts (authenticated
                              client + token refresh), cn.ts, techIcons.tsx
```

## Local dev

```bash
npm install
npm run dev        # http://localhost:5173 — /api proxies to localhost:5000
```

The dev proxy is configured in `vite.config.ts`, so the frontend never
needs to know the backend's real address locally.

## Build / lint

```bash
npm run build       # tsc -b && vite build
npm run lint          # oxlint
```

## Environment variables

Only `VITE_`-prefixed variables exist here, on purpose — Vite inlines
every one of them into the client bundle, so none of them may ever hold
a secret. See `.env.example`.

```
VITE_API_URL   # Base URL of the deployed Flask API. Leave unset in dev.
```

## The admin CMS

`/admin/login` → `/admin/dashboard` (protected by `ProtectedRoute`, which
is UX only — the backend independently checks a JWT on every request).

Six of the eight content types (Projects, Skills, Experience, Education,
Services, Social links) are plain orderable/publishable lists with
near-identical management needs, so they all go through one generic
`ResourceManagerPage` component driven by a small config object per
resource (`src/config/admin*.tsx`) — table columns, form fields, and the
mapping between the API's read shape and the form's write shape. Adding
a seventh list-type resource means writing one config file and one route,
not a bespoke page.

Profile and Site Settings are singletons, not lists, so they get their
own simple forms (`pages/admin/ProfilePage.tsx`, `SettingsPage.tsx`).

**Auth**: `src/lib/adminApi.ts` holds the access token in a module-level
variable (React memory, not storage) and automatically retries a request
once via `/api/admin/auth/refresh` on a 401 — using the httpOnly refresh
cookie the browser sends automatically, with the CSRF cookie value read
and sent as a header per flask-jwt-extended's double-submit pattern.

## Design system

Tokens (color, type, spacing conventions) live in `src/index.css` under
an `@theme` block — a dark, blue-tinted "engineering blueprint" surface
with a single teal signal accent and amber reserved for flagged content.
Space Grotesk for display type, Inter for body copy, JetBrains Mono for
code/labels/data. The admin dashboard reuses the same tokens rather than
a separate template, per the "keep the existing design" requirement.


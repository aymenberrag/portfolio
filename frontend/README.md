# Frontend — React + TypeScript + Vite + Tailwind

## Structure

```
src/
├── data/           # Everything content-related: projects, skills, socials,
│                    site copy, and the architecture-diagram data. Add a
│                    project or skill here — never in a component.
├── components/      # Reusable UI primitives (buttons, cards, nav, footer)
├── sections/         # Page sections composed in App.tsx (Hero, Projects, …)
├── hooks/             # useReducedMotion, useMagnetic
└── lib/                # api.ts (typed fetch client), cn.ts (classnames helper)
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

## Design system

Tokens (color, type, spacing conventions) live in `src/index.css` under
an `@theme` block — a dark, blue-tinted "engineering blueprint" surface
with a single teal signal accent and amber reserved for flagged content.
Space Grotesk for display type, Inter for body copy, JetBrains Mono for
code/labels/data.

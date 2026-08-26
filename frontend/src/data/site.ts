export const site = {
  name: "Aymen Berrag",
  role: "Full-Stack Developer & AI Developer",
  tagline: "I build the system, not just the page.",
  summary:
    "Full-stack developer focused on React and Python. I design REST APIs, model data, secure the boundary between them, and ship the result — from a Flask service behind Postgres to the AI layer bolted onto it.",
  location: "Algeria",
  email: "contact@aymenberrag.dev",
  availability: "Open to full-stack & AI engineering roles",
  url: "https://aymenberrag.dev",
  ogImage: "/og-cover.png",
  stack: {
    frontend: ["React", "TypeScript", "Vite", "Tailwind CSS", "TanStack Query"],
    backend: ["Python", "Flask", "Django", "Django REST Framework", "SQLAlchemy"],
    data: ["PostgreSQL", "SQLite", "Alembic / Flask-Migrate"],
    ai: ["LLM API integration", "RAG pipelines", "Prompt & tool design"],
    ops: ["Docker", "Vercel", "Render", "GitHub Actions"],
  },
} as const;

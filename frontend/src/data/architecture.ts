export type ArchLayer = {
  id: string;
  label: string;
  sublabel: string;
  detail: string;
  snippet: string;
  x: number;
  y: number;
};

// Coordinates are in a 0–100 viewBox unit space consumed by the
// ArchitectureDiagram SVG — kept out of the component so the diagram
// shape can change without touching layout math sprinkled through JSX.
export const architectureLayers: ArchLayer[] = [
  {
    id: "react",
    label: "React",
    sublabel: "Frontend",
    detail:
      "TypeScript + Vite. Talks to the backend only through a typed fetch client — never touches the database or holds provider credentials.",
    snippet: `const res = await fetch("/api/contact", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload),
});`,
    x: 12,
    y: 50,
  },
  {
    id: "api",
    label: "REST API",
    sublabel: "Contract",
    detail:
      "JSON in, JSON out, real HTTP status codes. Every route is validated at the boundary before it touches business logic.",
    snippet: `POST /api/contact
Content-Type: application/json
→ 201 Created | 400 Bad Request | 429 Too Many Requests`,
    x: 34,
    y: 20,
  },
  {
    id: "flask",
    label: "Flask",
    sublabel: "Backend",
    detail:
      "Application-factory pattern with blueprints, schemas, and services kept in separate modules — not one 400-line app.py.",
    snippet: `def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)
    db.init_app(app)
    limiter.init_app(app)
    app.register_blueprint(contact_bp)
    return app`,
    x: 56,
    y: 50,
  },
  {
    id: "sqlalchemy",
    label: "SQLAlchemy",
    sublabel: "ORM",
    detail:
      "Parameterized queries by construction. No raw SQL string ever touches user input.",
    snippet: `class ContactMessage(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), nullable=False)
    message = db.Column(db.Text, nullable=False)`,
    x: 78,
    y: 20,
  },
  {
    id: "postgres",
    label: "PostgreSQL",
    sublabel: "Database",
    detail:
      "Schema changes ship as reviewable Alembic migrations — never a manual edit against production.",
    snippet: `$ flask db migrate -m "add contact_message table"
$ flask db upgrade`,
    x: 92,
    y: 50,
  },
  {
    id: "ai",
    label: "AI Provider",
    sublabel: "Server-side only",
    detail:
      "Credentials live in backend environment variables. The browser calls Flask; Flask calls the AI provider — the key never ships to the client.",
    snippet: `# backend/.env — never committed, never sent to the browser
ANTHROPIC_API_KEY=sk-ant-...`,
    x: 56,
    y: 84,
  },
];

export const architectureEdges: [string, string][] = [
  ["react", "api"],
  ["api", "flask"],
  ["flask", "sqlalchemy"],
  ["sqlalchemy", "postgres"],
  ["flask", "ai"],
];

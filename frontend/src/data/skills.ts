export type SkillLevel = "learning" | "proficient" | "advanced";

export type SkillCategory =
  | "frontend"
  | "backend"
  | "data"
  | "ai"
  | "security"
  | "infrastructure";

export type Skill = {
  name: string;
  category: SkillCategory;
  level: SkillLevel;
};

export const skillCategoryLabels: Record<SkillCategory, string> = {
  frontend: "Frontend",
  backend: "Backend",
  data: "Data & Storage",
  ai: "AI Integration",
  security: "Security",
  infrastructure: "Infrastructure",
};

export const skills: Skill[] = [
  { name: "React", category: "frontend", level: "advanced" },
  { name: "TypeScript", category: "frontend", level: "advanced" },
  { name: "Tailwind CSS", category: "frontend", level: "advanced" },
  { name: "Vite", category: "frontend", level: "proficient" },
  { name: "TanStack Query", category: "frontend", level: "proficient" },

  { name: "Python", category: "backend", level: "advanced" },
  { name: "Flask", category: "backend", level: "advanced" },
  { name: "Django", category: "backend", level: "proficient" },
  { name: "Django REST Framework", category: "backend", level: "proficient" },
  { name: "REST API Design", category: "backend", level: "advanced" },

  { name: "PostgreSQL", category: "data", level: "advanced" },
  { name: "SQLAlchemy", category: "data", level: "advanced" },
  { name: "SQLite", category: "data", level: "proficient" },
  { name: "Alembic / Migrations", category: "data", level: "proficient" },

  { name: "LLM API Integration", category: "ai", level: "advanced" },
  { name: "Prompt & Tool Design", category: "ai", level: "proficient" },
  { name: "RAG Pipelines", category: "ai", level: "learning" },

  { name: "JWT & Session Auth", category: "security", level: "advanced" },
  { name: "Input Validation", category: "security", level: "advanced" },
  { name: "Rate Limiting", category: "security", level: "proficient" },
  { name: "OWASP Hardening", category: "security", level: "proficient" },

  { name: "Docker", category: "infrastructure", level: "proficient" },
  { name: "Vercel / Render", category: "infrastructure", level: "advanced" },
  { name: "GitHub Actions", category: "infrastructure", level: "proficient" },
];

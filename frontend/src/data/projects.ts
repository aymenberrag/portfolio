export type ProjectCategory = "full-stack" | "ai" | "backend" | "frontend";

export type Project = {
  id: string;
  title: string;
  description: string;
  category: ProjectCategory;
  featured: boolean;
  priority: number;
  year: number;
  technologies: string[];
  features: string[];
  image?: string;
  liveUrl?: string;
  githubUrl?: string;
};

// Lower `priority` sorts first. `featured` projects get the large
// showcase treatment; everything else renders in the compact grid.
export const projects: Project[] = [
  {
    id: "wellora",
    title: "Wellora",
    description:
      "A patient-facing healthcare platform for scheduling, records, and provider messaging, built on a Django REST API with role-based access control.",
    category: "full-stack",
    featured: true,
    priority: 1,
    year: 2025,
    technologies: ["React", "Django", "Django REST Framework", "PostgreSQL"],
    features: [
      "Role-based access for patients, providers, and admins",
      "Appointment scheduling with conflict detection",
      "Audit-logged record access for compliance",
    ],
    githubUrl: "https://github.com/aymenberrag/wellora",
  },
  {
    id: "sales-agent",
    title: "Sales Agent",
    description:
      "An AI sales assistant that qualifies leads and drafts follow-ups, with the LLM calls kept entirely server-side behind a Flask API.",
    category: "ai",
    featured: true,
    priority: 2,
    year: 2025,
    technologies: ["React", "Flask", "Python", "LLM API"],
    features: [
      "Server-side prompt orchestration — no API key ever reaches the browser",
      "Structured lead-qualification output, not free-form chat",
      "Rate-limited endpoints to control inference cost",
    ],
    githubUrl: "https://github.com/aymenberrag/sales-agent",
  },
  {
    id: "inventra",
    title: "Inventra",
    description:
      "Inventory and stock-tracking tool for small teams, with low-stock alerts and a lightweight Flask + SQLite backend.",
    category: "full-stack",
    featured: false,
    priority: 3,
    year: 2024,
    technologies: ["React", "Flask", "Python", "SQLite"],
    features: [
      "CSV import/export for bulk stock updates",
      "Threshold-based low-stock alerting",
      "Simple multi-warehouse support",
    ],
    githubUrl: "https://github.com/aymenberrag/inventra",
  },
  {
    id: "taskflow",
    title: "TaskFlow",
    description:
      "A JWT-authenticated task and project tracker with team boards, built to exercise a proper access-token / refresh-token strategy.",
    category: "full-stack",
    featured: false,
    priority: 4,
    year: 2024,
    technologies: ["React", "Flask", "SQLAlchemy", "JWT"],
    features: [
      "Short-lived access tokens with rotating refresh tokens",
      "Per-board permissions and invite links",
      "Optimistic UI updates reconciled against the API",
    ],
    githubUrl: "https://github.com/aymenberrag/taskflow",
  },
];

export const featuredProjects = projects
  .filter((p) => p.featured)
  .sort((a, b) => a.priority - b.priority);

export const secondaryProjects = projects
  .filter((p) => !p.featured)
  .sort((a, b) => a.priority - b.priority);

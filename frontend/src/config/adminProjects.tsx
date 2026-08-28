import type { AdminResourceConfig } from "@/types/adminResource";

// Read shape matches Project.to_admin_dict() on the backend.
export type AdminProject = {
  id: number;
  title: string;
  description: string;
  category: string;
  year: number | null;
  technologies: string[];
  features: string[];
  images: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  featured: boolean;
  priority: number;
  published: boolean;
};

export const projectsConfig: AdminResourceConfig<AdminProject> = {
  name: "projects",
  singularLabel: "Project",
  pluralLabel: "Projects",
  apiBasePath: "/api/admin/projects",
  supportsOrdering: true,
  supportsPublishing: true,
  supportsFeatured: true,
  isPublished: (p) => p.published,
  isFeatured: (p) => p.featured,
  itemLabel: (p) => p.title,
  columns: [
    { header: "Title", render: (p) => <span className="text-ink">{p.title}</span> },
    {
      header: "Technologies",
      render: (p) => <span className="text-ink-muted">{p.technologies.join(", ")}</span>,
    },
    { header: "Year", render: (p) => p.year ?? "—" },
  ],
  fields: [
    { key: "title", label: "Title", type: "text", required: true },
    { key: "description", label: "Description", type: "textarea", required: true },
    {
      key: "category",
      label: "Category",
      type: "select",
      options: [
        { value: "full-stack", label: "Full-stack" },
        { value: "ai", label: "AI" },
        { value: "backend", label: "Backend" },
        { value: "frontend", label: "Frontend" },
      ],
    },
    { key: "year", label: "Year", type: "number" },
    { key: "technologies", label: "Technologies", type: "tags", placeholder: "React, Flask, …" },
    { key: "features", label: "Key features", type: "tags", placeholder: "One feature, Enter…" },
    { key: "github_url", label: "GitHub URL", type: "url" },
    { key: "live_url", label: "Live URL", type: "url" },
    { key: "images", label: "Cover image", type: "image" },
    { key: "is_featured", label: "Featured", type: "boolean", helpText: "Show in the flagship layout" },
    { key: "is_published", label: "Published", type: "boolean", helpText: "Visible on the live site" },
  ],
  toFormValues: (p) => ({
    title: p.title,
    description: p.description,
    category: p.category,
    year: p.year,
    technologies: p.technologies,
    features: p.features,
    github_url: p.githubUrl ?? "",
    live_url: p.liveUrl ?? "",
    images: p.images[0] ?? "",
    is_featured: p.featured,
    is_published: p.published,
  }),
  toApiPayload: (values) => ({
    ...values,
    images: values.images ? [values.images as string] : [],
    github_url: values.github_url || null,
    live_url: values.live_url || null,
  }),
  emptyFormValues: {
    title: "",
    description: "",
    category: "full-stack",
    year: new Date().getFullYear(),
    technologies: [],
    features: [],
    github_url: "",
    live_url: "",
    images: "",
    is_featured: false,
    is_published: true,
  },
};

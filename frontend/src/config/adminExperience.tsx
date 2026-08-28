import type { AdminResourceConfig } from "@/types/adminResource";

export type AdminExperience = {
  id: number;
  company: string;
  position: string;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  isCurrent: boolean;
  description: string | null;
  technologies: string[];
  published: boolean;
  featured: boolean;
  order: number;
};

export const experienceConfig: AdminResourceConfig<AdminExperience> = {
  name: "experience",
  singularLabel: "Experience entry",
  pluralLabel: "Experience",
  apiBasePath: "/api/admin/experience",
  supportsOrdering: true,
  supportsPublishing: true,
  supportsFeatured: false,
  isPublished: (e) => e.published,
  itemLabel: (e) => `${e.position} at ${e.company}`,
  columns: [
    { header: "Company", render: (e) => <span className="text-ink">{e.company}</span> },
    { header: "Position", render: (e) => <span className="text-ink-muted">{e.position}</span> },
    {
      header: "Dates",
      render: (e) => (
        <span className="font-mono text-xs text-ink-faint">
          {e.startDate ?? "—"} – {e.isCurrent ? "Present" : (e.endDate ?? "—")}
        </span>
      ),
    },
  ],
  fields: [
    { key: "company", label: "Company", type: "text", required: true },
    { key: "position", label: "Position", type: "text", required: true },
    { key: "location", label: "Location", type: "text" },
    { key: "start_date", label: "Start date", type: "date", required: true },
    { key: "end_date", label: "End date", type: "date" },
    { key: "is_current", label: "Current position", type: "boolean" },
    { key: "description", label: "Description", type: "textarea" },
    { key: "technologies", label: "Technologies", type: "tags", placeholder: "React, Flask, …" },
    { key: "is_published", label: "Published", type: "boolean" },
  ],
  toFormValues: (e) => ({
    company: e.company,
    position: e.position,
    location: e.location ?? "",
    start_date: e.startDate ?? "",
    end_date: e.endDate ?? "",
    is_current: e.isCurrent,
    description: e.description ?? "",
    technologies: e.technologies,
    is_published: e.published,
  }),
  toApiPayload: (values) => ({
    ...values,
    end_date: values.end_date || null,
    location: values.location || null,
  }),
  emptyFormValues: {
    company: "",
    position: "",
    location: "",
    start_date: "",
    end_date: "",
    is_current: false,
    description: "",
    technologies: [],
    is_published: true,
  },
};

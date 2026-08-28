import type { AdminResourceConfig } from "@/types/adminResource";

export type AdminEducation = {
  id: number;
  institution: string;
  degree: string | null;
  fieldOfStudy: string | null;
  startDate: string | null;
  endDate: string | null;
  description: string | null;
  published: boolean;
  featured: boolean;
  order: number;
};

export const educationConfig: AdminResourceConfig<AdminEducation> = {
  name: "education",
  singularLabel: "Education entry",
  pluralLabel: "Education",
  apiBasePath: "/api/admin/education",
  supportsOrdering: true,
  supportsPublishing: true,
  supportsFeatured: false,
  isPublished: (e) => e.published,
  itemLabel: (e) => e.institution,
  columns: [
    { header: "Institution", render: (e) => <span className="text-ink">{e.institution}</span> },
    { header: "Degree", render: (e) => <span className="text-ink-muted">{e.degree ?? "—"}</span> },
    { header: "Field", render: (e) => <span className="text-ink-muted">{e.fieldOfStudy ?? "—"}</span> },
  ],
  fields: [
    { key: "institution", label: "Institution", type: "text", required: true },
    { key: "degree", label: "Degree", type: "text" },
    { key: "field_of_study", label: "Field of study", type: "text" },
    { key: "start_date", label: "Start date", type: "date" },
    { key: "end_date", label: "End date", type: "date" },
    { key: "description", label: "Description", type: "textarea" },
    { key: "is_published", label: "Published", type: "boolean" },
  ],
  toFormValues: (e) => ({
    institution: e.institution,
    degree: e.degree ?? "",
    field_of_study: e.fieldOfStudy ?? "",
    start_date: e.startDate ?? "",
    end_date: e.endDate ?? "",
    description: e.description ?? "",
    is_published: e.published,
  }),
  emptyFormValues: {
    institution: "",
    degree: "",
    field_of_study: "",
    start_date: "",
    end_date: "",
    description: "",
    is_published: true,
  },
};

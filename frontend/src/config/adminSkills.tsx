import { resolveTechIcon } from "@/lib/techIcons";
import type { AdminResourceConfig } from "@/types/adminResource";

export type AdminSkill = {
  id: number;
  name: string;
  category: string;
  iconKey: string | null;
  level: string;
  published: boolean;
  featured: boolean;
  order: number;
};

export const skillsConfig: AdminResourceConfig<AdminSkill> = {
  name: "skills",
  singularLabel: "Skill",
  pluralLabel: "Skills",
  apiBasePath: "/api/admin/skills",
  supportsOrdering: true,
  supportsPublishing: true,
  supportsFeatured: true,
  isPublished: (s) => s.published,
  isFeatured: (s) => s.featured,
  itemLabel: (s) => s.name,
  columns: [
    {
      header: "Skill",
      render: (s) => {
        const Icon = resolveTechIcon(s.iconKey);
        return (
          <span className="flex items-center gap-2 text-ink">
            <Icon className="h-4 w-4 text-ink-muted" /> {s.name}
          </span>
        );
      },
    },
    { header: "Category", render: (s) => <span className="text-ink-muted">{s.category}</span> },
    { header: "Level", render: (s) => <span className="text-ink-muted">{s.level}</span> },
  ],
  fields: [
    { key: "name", label: "Name", type: "text", required: true, placeholder: "React" },
    {
      key: "category",
      label: "Category",
      type: "select",
      options: [
        { value: "frontend", label: "Frontend" },
        { value: "backend", label: "Backend" },
        { value: "data", label: "Data & Storage" },
        { value: "ai", label: "AI Integration" },
        { value: "security", label: "Security" },
        { value: "infrastructure", label: "Infrastructure" },
      ],
    },
    {
      key: "icon_key",
      label: "Icon key",
      type: "text",
      placeholder: "react",
      helpText: "Matches a known technology name (react, flask, postgresql, docker, …)",
    },
    {
      key: "proficiency",
      label: "Proficiency",
      type: "select",
      options: [
        { value: "learning", label: "Learning" },
        { value: "proficient", label: "Proficient" },
        { value: "advanced", label: "Advanced" },
      ],
    },
    { key: "is_featured", label: "Featured", type: "boolean" },
    { key: "is_published", label: "Published", type: "boolean" },
  ],
  toFormValues: (s) => ({
    name: s.name,
    category: s.category,
    icon_key: s.iconKey ?? "",
    proficiency: s.level,
    is_featured: s.featured,
    is_published: s.published,
  }),
  emptyFormValues: {
    name: "",
    category: "backend",
    icon_key: "",
    proficiency: "proficient",
    is_featured: false,
    is_published: true,
  },
};

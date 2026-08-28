import { resolveTechIcon } from "@/lib/techIcons";
import type { AdminResourceConfig } from "@/types/adminResource";

export type AdminService = {
  id: number;
  title: string;
  description: string;
  iconKey: string | null;
  published: boolean;
  featured: boolean;
  order: number;
};

export const servicesConfig: AdminResourceConfig<AdminService> = {
  name: "services",
  singularLabel: "Service",
  pluralLabel: "Services",
  apiBasePath: "/api/admin/services",
  supportsOrdering: true,
  supportsPublishing: true,
  supportsFeatured: false,
  isPublished: (s) => s.published,
  itemLabel: (s) => s.title,
  columns: [
    {
      header: "Service",
      render: (s) => {
        const Icon = resolveTechIcon(s.iconKey);
        return (
          <span className="flex items-center gap-2 text-ink">
            <Icon className="h-4 w-4 text-ink-muted" /> {s.title}
          </span>
        );
      },
    },
    {
      header: "Description",
      render: (s) => <span className="text-ink-muted line-clamp-1">{s.description}</span>,
    },
  ],
  fields: [
    { key: "title", label: "Title", type: "text", required: true },
    { key: "description", label: "Description", type: "textarea", required: true },
    {
      key: "icon_key",
      label: "Icon key",
      type: "text",
      placeholder: "python",
      helpText: "Matches a known technology name — used as a decorative icon",
    },
    { key: "is_published", label: "Published", type: "boolean" },
  ],
  toFormValues: (s) => ({
    title: s.title,
    description: s.description,
    icon_key: s.iconKey ?? "",
    is_published: s.published,
  }),
  emptyFormValues: { title: "", description: "", icon_key: "", is_published: true },
};

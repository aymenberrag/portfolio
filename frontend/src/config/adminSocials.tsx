import type { AdminResourceConfig } from "@/types/adminResource";

export type AdminSocialLink = {
  id: number;
  platform: string;
  label: string;
  url: string;
  published: boolean;
  featured: boolean;
  order: number;
};

export const socialsConfig: AdminResourceConfig<AdminSocialLink> = {
  name: "socials",
  singularLabel: "Social link",
  pluralLabel: "Social links",
  apiBasePath: "/api/admin/socials",
  supportsOrdering: true,
  supportsPublishing: true,
  supportsFeatured: false,
  isPublished: (s) => s.published,
  itemLabel: (s) => s.label,
  columns: [
    { header: "Platform", render: (s) => <span className="text-ink">{s.platform}</span> },
    { header: "Label", render: (s) => <span className="text-ink-muted">{s.label}</span> },
    {
      header: "URL",
      render: (s) => (
        <a
          href={s.url}
          target="_blank"
          rel="noreferrer"
          className="text-signal hover:text-signal-dim"
        >
          {s.url}
        </a>
      ),
    },
  ],
  fields: [
    {
      key: "platform",
      label: "Platform",
      type: "select",
      options: [
        { value: "github", label: "GitHub" },
        { value: "linkedin", label: "LinkedIn" },
        { value: "email", label: "Email" },
        { value: "x", label: "X / Twitter" },
        { value: "instagram", label: "Instagram" },
        { value: "other", label: "Other" },
      ],
    },
    { key: "label", label: "Label", type: "text", required: true, placeholder: "GitHub" },
    {
      key: "url",
      label: "URL",
      type: "text",
      required: true,
      placeholder: "https://github.com/… or mailto:you@example.com",
    },
    { key: "is_published", label: "Published", type: "boolean" },
  ],
  toFormValues: (s) => ({
    platform: s.platform,
    label: s.label,
    url: s.url,
    is_published: s.published,
  }),
  emptyFormValues: { platform: "github", label: "", url: "", is_published: true },
};

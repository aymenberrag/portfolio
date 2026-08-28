export type AdminFieldType =
  | "text"
  | "textarea"
  | "number"
  | "date"
  | "boolean"
  | "select"
  | "tags"
  | "url"
  | "image";

export type AdminFieldConfig = {
  // Must match the backend write-schema key exactly (snake_case).
  key: string;
  label: string;
  type: AdminFieldType;
  required?: boolean;
  options?: { value: string; label: string }[];
  placeholder?: string;
  helpText?: string;
};

export type AdminColumnConfig<T> = {
  header: string;
  render: (item: T) => React.ReactNode;
  className?: string;
};

export type AdminResourceConfig<T extends { id: number }> = {
  name: string;
  singularLabel: string;
  pluralLabel: string;
  apiBasePath: string; // e.g. /api/admin/projects
  fields: AdminFieldConfig[];
  columns: AdminColumnConfig<T>[];
  // Converts a read-shaped item (to_admin_dict output) into the flat
  // form-state object keyed by each field's write-schema key — needed
  // because a few read keys (featured/published/order) don't match
  // their write counterparts (is_featured/is_published/display_order).
  toFormValues: (item: T) => Record<string, unknown>;
  // Converts flat form-state back into the exact payload shape the
  // backend write-schema expects — the inverse of toFormValues, needed
  // wherever the two shapes genuinely differ (e.g. a single image field
  // in the form vs. an `images: string[]` column in the API).
  toApiPayload?: (values: Record<string, unknown>) => Record<string, unknown>;
  emptyFormValues: Record<string, unknown>;
  supportsOrdering?: boolean;
  supportsFeatured?: boolean;
  supportsPublishing?: boolean;
  isPublished?: (item: T) => boolean;
  isFeatured?: (item: T) => boolean;
  itemLabel: (item: T) => string;
};

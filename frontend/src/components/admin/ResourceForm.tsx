import { useState, type FormEvent } from "react";
import { MagneticButton } from "@/components/MagneticButton";
import { uploadImage } from "@/lib/adminApi";
import { useToast } from "@/context/ToastContext";
import type { AdminFieldConfig } from "@/types/adminResource";

function TagsInput({
  value,
  onChange,
  placeholder,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  const commit = () => {
    const trimmed = draft.trim();
    if (trimmed && !value.includes(trimmed)) onChange([...value, trimmed]);
    setDraft("");
  };

  return (
    <div className="rounded-md border border-border bg-surface px-3 py-2 focus-within:border-signal">
      <div className="flex flex-wrap gap-1.5">
        {value.map((tag) => (
          <span
            key={tag}
            className="flex items-center gap-1 rounded border border-border-strong px-2 py-0.5 font-mono text-xs text-ink-muted"
          >
            {tag}
            <button
              type="button"
              onClick={() => onChange(value.filter((t) => t !== tag))}
              className="text-ink-faint hover:text-danger"
              aria-label={`Remove ${tag}`}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              commit();
            } else if (e.key === "Backspace" && draft === "" && value.length > 0) {
              onChange(value.slice(0, -1));
            }
          }}
          onBlur={commit}
          placeholder={value.length === 0 ? placeholder : ""}
          className="min-w-[6rem] flex-1 bg-transparent py-0.5 text-sm text-ink outline-none"
        />
      </div>
    </div>
  );
}

function ImageField({
  value,
  onChange,
}: {
  value: string;
  onChange: (url: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const { show } = useToast();

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadImage(file);
      onChange(url);
    } catch {
      show("Image upload failed.", "error");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://… or upload below"
        className="w-full rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-signal"
      />
      <input
        type="file"
        accept="image/*"
        onChange={(e) => handleFile(e.target.files?.[0])}
        disabled={uploading}
        className="block w-full font-mono text-xs text-ink-muted file:mr-3 file:rounded-md file:border file:border-border-strong file:bg-surface-raised file:px-3 file:py-1.5 file:font-mono file:text-xs file:text-ink"
      />
      {uploading && <p className="font-mono text-xs text-ink-faint">Uploading…</p>}
      {value && (
        <img
          src={value}
          alt=""
          className="h-20 w-32 rounded border border-border object-cover"
        />
      )}
    </div>
  );
}

export function ResourceForm({
  fields,
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = "Save",
}: {
  fields: AdminFieldConfig[];
  initialValues: Record<string, unknown>;
  onSubmit: (values: Record<string, unknown>) => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}) {
  const [values, setValues] = useState<Record<string, unknown>>(initialValues);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const setField = (key: string, value: unknown) => setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await onSubmit(values);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong saving this.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
      {fields.map((field) => {
        const value = values[field.key];
        return (
          <div key={field.key}>
            <label className="mb-1.5 block font-mono text-xs text-ink-muted">
              {field.label}
              {field.required && <span className="text-signal"> *</span>}
            </label>

            {field.type === "text" || field.type === "url" ? (
              <input
                type={field.type === "url" ? "url" : "text"}
                required={field.required}
                value={(value as string) ?? ""}
                placeholder={field.placeholder}
                onChange={(e) => setField(field.key, e.target.value)}
                className="w-full rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-signal"
              />
            ) : field.type === "textarea" ? (
              <textarea
                required={field.required}
                rows={4}
                value={(value as string) ?? ""}
                placeholder={field.placeholder}
                onChange={(e) => setField(field.key, e.target.value)}
                className="w-full resize-none rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-signal"
              />
            ) : field.type === "number" ? (
              <input
                type="number"
                required={field.required}
                value={(value as number | string) ?? ""}
                onChange={(e) =>
                  setField(field.key, e.target.value === "" ? null : Number(e.target.value))
                }
                className="w-full rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-signal"
              />
            ) : field.type === "date" ? (
              <input
                type="date"
                required={field.required}
                value={(value as string) ?? ""}
                onChange={(e) => setField(field.key, e.target.value || null)}
                className="w-full rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-signal"
              />
            ) : field.type === "boolean" ? (
              <label className="flex items-center gap-2 py-1">
                <input
                  type="checkbox"
                  checked={Boolean(value)}
                  onChange={(e) => setField(field.key, e.target.checked)}
                  className="h-4 w-4 accent-[var(--color-signal)]"
                />
                <span className="text-sm text-ink-muted">{field.helpText ?? "Enabled"}</span>
              </label>
            ) : field.type === "select" ? (
              <select
                required={field.required}
                value={(value as string) ?? ""}
                onChange={(e) => setField(field.key, e.target.value)}
                className="w-full rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none transition-colors focus:border-signal"
              >
                {field.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            ) : field.type === "tags" ? (
              <TagsInput
                value={(value as string[]) ?? []}
                onChange={(next) => setField(field.key, next)}
                placeholder={field.placeholder}
              />
            ) : field.type === "image" ? (
              <ImageField
                value={(value as string) ?? ""}
                onChange={(url) => setField(field.key, url)}
              />
            ) : null}

            {field.helpText && field.type !== "boolean" && (
              <p className="mt-1 font-mono text-[11px] text-ink-faint">{field.helpText}</p>
            )}
          </div>
        );
      })}

      {error && (
        <p role="alert" className="font-mono text-sm text-danger">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <MagneticButton variant="outline" type="button" onClick={onCancel}>
          Cancel
        </MagneticButton>
        <MagneticButton
          variant="solid"
          type="submit"
          disabled={submitting}
          className="disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Saving…" : submitLabel}
        </MagneticButton>
      </div>
    </form>
  );
}

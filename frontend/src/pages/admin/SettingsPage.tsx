import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { getSingleton, updateSingleton } from "@/lib/adminApi";
import { useToast } from "@/context/ToastContext";
import { MagneticButton } from "@/components/MagneticButton";
import type { SiteSettings } from "@/types/content";

const EMPTY: SiteSettings = {
  siteTitle: "",
  siteDescription: "",
  contactFormEnabled: true,
  aiAssistantEnabled: true,
};

export function SettingsPage() {
  const queryClient = useQueryClient();
  const { show } = useToast();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: () => getSingleton<SiteSettings>("/api/admin/settings"),
  });

  const [form, setForm] = useState<SiteSettings | null>(null);
  const values = form ?? data ?? EMPTY;

  const mutation = useMutation({
    mutationFn: (payload: Partial<SiteSettings>) =>
      updateSingleton<SiteSettings>("/api/admin/settings", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
      queryClient.invalidateQueries({ queryKey: ["public", "settings"] });
      show("Settings updated.", "success");
    },
    onError: () => show("Couldn't save settings.", "error"),
  });

  const set = <K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) =>
    setForm({ ...values, [key]: value });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutation.mutate(values);
  };

  if (isLoading) return <p className="font-mono text-sm text-ink-faint">Loading…</p>;

  return (
    <div className="max-w-xl">
      <h1 className="font-[var(--font-display)] text-2xl text-ink">Site settings</h1>
      <p className="mt-1 text-sm text-ink-muted">Global toggles and metadata for the live site.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <label className="mb-1.5 block font-mono text-xs text-ink-muted">Site title</label>
          <input
            value={values.siteTitle}
            onChange={(e) => set("siteTitle", e.target.value)}
            className="w-full rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none focus:border-signal"
          />
        </div>
        <div>
          <label className="mb-1.5 block font-mono text-xs text-ink-muted">Site description</label>
          <textarea
            rows={3}
            value={values.siteDescription}
            onChange={(e) => set("siteDescription", e.target.value)}
            className="w-full resize-none rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none focus:border-signal"
          />
        </div>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={values.contactFormEnabled}
            onChange={(e) => set("contactFormEnabled", e.target.checked)}
            className="h-4 w-4 accent-[var(--color-signal)]"
          />
          <span className="text-sm text-ink-muted">Contact form enabled</span>
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={values.aiAssistantEnabled}
            onChange={(e) => set("aiAssistantEnabled", e.target.checked)}
            className="h-4 w-4 accent-[var(--color-signal)]"
          />
          <span className="text-sm text-ink-muted">AI assistant enabled</span>
        </label>

        <MagneticButton
          type="submit"
          variant="solid"
          disabled={mutation.isPending}
          className="disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mutation.isPending ? "Saving…" : "Save settings"}
        </MagneticButton>
      </form>
    </div>
  );
}

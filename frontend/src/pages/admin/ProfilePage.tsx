import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getSingleton, updateSingleton, uploadImage } from "@/lib/adminApi";
import { useToast } from "@/context/ToastContext";
import { MagneticButton } from "@/components/MagneticButton";
import { useState, type FormEvent } from "react";
import type { Profile } from "@/types/content";

const EMPTY: Profile = {
  name: "",
  title: "",
  introduction: "",
  about: "",
  profileImageUrl: null,
  location: null,
  email: null,
  resumeUrl: null,
  availability: null,
};

export function ProfilePage() {
  const queryClient = useQueryClient();
  const { show } = useToast();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "profile"],
    queryFn: () => getSingleton<Profile>("/api/admin/profile"),
  });

  const [form, setForm] = useState<Profile | null>(null);
  const [uploading, setUploading] = useState(false);
  const values = form ?? data ?? EMPTY;

  const mutation = useMutation({
    mutationFn: (payload: Partial<Profile>) => updateSingleton<Profile>("/api/admin/profile", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "profile"] });
      queryClient.invalidateQueries({ queryKey: ["public", "profile"] });
      show("Profile updated.", "success");
    },
    onError: () => show("Couldn't save the profile.", "error"),
  });

  const set = <K extends keyof Profile>(key: K, value: Profile[K]) =>
    setForm({ ...values, [key]: value });

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadImage(file);
      set("profileImageUrl", url);
    } catch {
      show("Image upload failed.", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    mutation.mutate(values);
  };

  if (isLoading) return <p className="font-mono text-sm text-ink-faint">Loading…</p>;

  return (
    <div className="max-w-2xl">
      <h1 className="font-[var(--font-display)] text-2xl text-ink">Profile</h1>
      <p className="mt-1 text-sm text-ink-muted">
        This powers the hero section and contact details on the live site.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name">
            <input
              value={values.name}
              onChange={(e) => set("name", e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none focus:border-signal"
            />
          </Field>
          <Field label="Title">
            <input
              value={values.title}
              onChange={(e) => set("title", e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none focus:border-signal"
            />
          </Field>
        </div>

        <Field label="Introduction (hero tagline)">
          <input
            value={values.introduction}
            onChange={(e) => set("introduction", e.target.value)}
            className="w-full rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none focus:border-signal"
          />
        </Field>

        <Field label="About">
          <textarea
            rows={5}
            value={values.about}
            onChange={(e) => set("about", e.target.value)}
            className="w-full resize-none rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none focus:border-signal"
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Location">
            <input
              value={values.location ?? ""}
              onChange={(e) => set("location", e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none focus:border-signal"
            />
          </Field>
          <Field label="Email">
            <input
              type="email"
              value={values.email ?? ""}
              onChange={(e) => set("email", e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none focus:border-signal"
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Resume URL">
            <input
              value={values.resumeUrl ?? ""}
              onChange={(e) => set("resumeUrl", e.target.value)}
              className="w-full rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none focus:border-signal"
            />
          </Field>
          <Field label="Availability">
            <input
              value={values.availability ?? ""}
              onChange={(e) => set("availability", e.target.value)}
              placeholder="Open to full-stack roles"
              className="w-full rounded-md border border-border bg-surface px-4 py-3 text-sm text-ink outline-none focus:border-signal"
            />
          </Field>
        </div>

        <Field label="Profile image">
          <input
            type="file"
            accept="image/*"
            disabled={uploading}
            onChange={(e) => handleImageUpload(e.target.files?.[0])}
            className="block w-full font-mono text-xs text-ink-muted file:mr-3 file:rounded-md file:border file:border-border-strong file:bg-surface-raised file:px-3 file:py-1.5 file:font-mono file:text-xs file:text-ink"
          />
          {values.profileImageUrl && (
            <img
              src={values.profileImageUrl}
              alt=""
              className="mt-2 h-20 w-20 rounded-full border border-border object-cover"
            />
          )}
        </Field>

        <MagneticButton
          type="submit"
          variant="solid"
          disabled={mutation.isPending}
          className="disabled:cursor-not-allowed disabled:opacity-60"
        >
          {mutation.isPending ? "Saving…" : "Save profile"}
        </MagneticButton>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="mb-1.5 block font-mono text-xs text-ink-muted">{label}</label>
      {children}
    </div>
  );
}

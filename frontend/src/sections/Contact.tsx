import { useState, type FormEvent } from "react";
import { ApiError, submitContact } from "@/lib/api";
import { MagneticButton } from "@/components/MagneticButton";
import { SectionLabel } from "@/components/SectionLabel";
import { site } from "@/data/site";
import { useProfileQuery, useSocialsQuery } from "@/hooks/usePublicContent";

type Status = "idle" | "submitting" | "success" | "error";

const initialForm = { name: "", email: "", subject: "", message: "", company_website: "" };

export function Contact() {
  const [form, setForm] = useState(initialForm);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const { data: socials } = useSocialsQuery();
  const { data: profile } = useProfileQuery();
  const location = profile?.location && profile.location.trim().length > 0 ? profile.location : site.location;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (status === "submitting") return; // belt-and-braces guard against double submission
    setStatus("submitting");
    setErrorMessage("");
    try {
      await submitContact(form);
      setStatus("success");
      setForm(initialForm);
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof ApiError ? err.message : "Something went wrong. Please try again.",
      );
    }
  };

  return (
    <section id="contact" className="relative px-6 py-28">
      <div className="mx-auto max-w-4xl">
        <SectionLabel index="06" label="Contact" />
        <h2 className="max-w-2xl font-[var(--font-display)] text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          Send it through the real API.
        </h2>
        <p className="mt-4 max-w-xl text-ink-muted">
          This form posts to a Flask endpoint — validated, rate-limited, and stored in Postgres.
          You can also reach me directly.
        </p>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <ul className="space-y-4 font-mono text-sm">
            {(socials ?? []).map((social) => (
              <li key={social.id}>
                <a
                  href={social.url}
                  target={social.platform === "email" ? undefined : "_blank"}
                  rel="noreferrer"
                  className="flex items-center justify-between rounded-lg border border-border px-4 py-3 text-ink-muted transition-colors hover:border-signal hover:text-signal"
                >
                  {social.label}
                  <span>{social.url.replace(/^mailto:/, "")}</span>
                </a>
              </li>
            ))}
            <li className="rounded-lg border border-dashed border-border px-4 py-3 text-ink-faint">
              {location}
            </li>
          </ul>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Honeypot — hidden from real users via CSS, invisible to screen readers via
                aria-hidden + tabIndex, but present in the DOM for bots that blind-fill forms. */}
            <div className="absolute -left-[9999px]" aria-hidden="true">
              <label htmlFor="company_website">Company website</label>
              <input
                id="company_website"
                name="company_website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.company_website}
                onChange={(e) => setForm({ ...form, company_website: e.target.value })}
              />
            </div>

            <div>
              <label htmlFor="name" className="mb-1.5 block font-mono text-xs text-ink-muted">
                Name
              </label>
              <input
                id="name"
                required
                minLength={2}
                maxLength={120}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                disabled={status === "submitting"}
                className="w-full rounded-md border border-border bg-surface px-4 py-3 text-ink outline-none transition-colors focus:border-signal disabled:opacity-50"
              />
            </div>

            <div>
              <label htmlFor="email" className="mb-1.5 block font-mono text-xs text-ink-muted">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                maxLength={255}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                disabled={status === "submitting"}
                className="w-full rounded-md border border-border bg-surface px-4 py-3 text-ink outline-none transition-colors focus:border-signal disabled:opacity-50"
              />
            </div>

            <div>
              <label htmlFor="subject" className="mb-1.5 block font-mono text-xs text-ink-muted">
                Subject <span className="text-ink-faint">(optional)</span>
              </label>
              <input
                id="subject"
                maxLength={200}
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                disabled={status === "submitting"}
                className="w-full rounded-md border border-border bg-surface px-4 py-3 text-ink outline-none transition-colors focus:border-signal disabled:opacity-50"
              />
            </div>

            <div>
              <label htmlFor="message" className="mb-1.5 block font-mono text-xs text-ink-muted">
                Message
              </label>
              <textarea
                id="message"
                required
                minLength={10}
                maxLength={4000}
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                disabled={status === "submitting"}
                className="w-full resize-none rounded-md border border-border bg-surface px-4 py-3 text-ink outline-none transition-colors focus:border-signal disabled:opacity-50"
              />
            </div>

            <MagneticButton
              type="submit"
              variant="solid"
              className="w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
              disabled={status === "submitting"}
            >
              {status === "submitting" ? "Sending..." : "Send message"}
            </MagneticButton>

            {status === "success" && (
              <p role="status" className="font-mono text-sm text-signal">
                Message sent successfully.
              </p>
            )}
            {status === "error" && (
              <p role="alert" className="font-mono text-sm text-danger">
                {errorMessage}
              </p>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}

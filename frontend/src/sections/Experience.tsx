import { SectionLabel } from "@/components/SectionLabel";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SkeletonCard } from "@/components/SkeletonCard";
import { useExperienceQuery } from "@/hooks/usePublicContent";

function formatDate(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  return date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
}

export function Experience() {
  const { data: experience, isLoading, isError } = useExperienceQuery();

  if (!isLoading && !isError && (experience ?? []).length === 0) return null;

  return (
    <section id="experience" className="grid-field-fine relative px-6 py-28">
      <div className="mx-auto max-w-4xl">
        <SectionLabel index="05" label="Experience" />
        <h2 className="max-w-2xl font-[var(--font-display)] text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          Where I've built it.
        </h2>

        {isLoading && (
          <div className="mt-14 space-y-6">
            <SkeletonCard className="h-32" />
            <SkeletonCard className="h-32" />
          </div>
        )}

        {!isLoading && !isError && (
          <ol className="mt-14 space-y-8 border-l border-border pl-8">
            {(experience ?? []).map((role, i) => (
              <ScrollReveal key={role.id} delay={i * 0.06}>
                <li className="relative">
                  <span
                    className="absolute -left-[calc(2rem+5px)] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-bg bg-signal"
                    aria-hidden
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-[var(--font-display)] text-xl text-ink">
                      {role.position} · <span className="text-ink-muted">{role.company}</span>
                    </h3>
                    <span className="font-mono text-xs text-ink-faint">
                      {formatDate(role.startDate)} — {role.isCurrent ? "Present" : formatDate(role.endDate)}
                    </span>
                  </div>
                  {role.location && (
                    <p className="mt-1 font-mono text-xs text-ink-faint">{role.location}</p>
                  )}
                  {role.description && (
                    <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                      {role.description}
                    </p>
                  )}
                  {role.technologies.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {role.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-border-strong px-2 py-0.5 font-mono text-[11px] text-ink-muted"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </li>
              </ScrollReveal>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}

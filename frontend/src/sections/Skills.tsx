import { SectionLabel } from "@/components/SectionLabel";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SkeletonCard } from "@/components/SkeletonCard";
import { useSkillsQuery } from "@/hooks/usePublicContent";
import { resolveTechIcon } from "@/lib/techIcons";
import type { Skill, SkillCategory, SkillLevel } from "@/types/content";

const categoryOrder: SkillCategory[] = [
  "frontend",
  "backend",
  "data",
  "ai",
  "security",
  "infrastructure",
];

const categoryLabels: Record<SkillCategory, string> = {
  frontend: "Frontend",
  backend: "Backend",
  data: "Data & Storage",
  ai: "AI Integration",
  security: "Security",
  infrastructure: "Infrastructure",
};

const levelDots: Record<SkillLevel, number> = {
  learning: 1,
  proficient: 2,
  advanced: 3,
};

function SkillRow({ skill }: { skill: Skill }) {
  const Icon = resolveTechIcon(skill.iconKey);
  return (
    <li className="group flex items-center justify-between gap-3">
      <span className="flex items-center gap-2.5 text-sm text-ink">
        <Icon
          className="h-4 w-4 shrink-0 text-ink-muted transition-all duration-300 group-hover:-translate-y-0.5 group-hover:text-signal"
          aria-hidden
        />
        {skill.name}
      </span>
      <span className="flex gap-1" aria-hidden>
        {[1, 2, 3].map((n) => (
          <span
            key={n}
            className={`h-1.5 w-1.5 rounded-full ${
              n <= levelDots[skill.level] ? "bg-signal" : "bg-border-strong"
            }`}
          />
        ))}
      </span>
      <span className="sr-only">{skill.level}</span>
    </li>
  );
}

export function Skills() {
  const { data: skills, isLoading, isError } = useSkillsQuery();

  return (
    <section id="skills" className="grid-field-fine relative px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index="03" label="Skills" />
        <h2 className="max-w-2xl font-[var(--font-display)] text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          The toolbox, grouped by what it's for.
        </h2>

        {isLoading && (
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <SkeletonCard className="h-48" />
            <SkeletonCard className="h-48" />
            <SkeletonCard className="h-48" />
          </div>
        )}

        {isError && (
          <p className="mt-14 rounded-lg border border-border bg-surface/40 p-6 text-sm text-ink-muted">
            Couldn't load skills right now — the API may be unreachable.
          </p>
        )}

        {!isLoading && !isError && (
          <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {categoryOrder.map((category, i) => {
              const items = (skills ?? []).filter((s) => s.category === category);
              if (items.length === 0) return null;
              return (
                <ScrollReveal key={category} delay={i * 0.05}>
                  <div className="rounded-lg border border-border bg-surface/40 p-6">
                    <h3 className="font-mono text-xs uppercase tracking-widest text-signal">
                      {categoryLabels[category]}
                    </h3>
                    <ul className="mt-4 space-y-3">
                      {items.map((skill) => (
                        <SkillRow key={skill.id} skill={skill} />
                      ))}
                    </ul>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

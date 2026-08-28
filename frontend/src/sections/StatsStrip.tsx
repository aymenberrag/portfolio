import { AnimatedCounter } from "@/components/AnimatedCounter";
import { ScrollReveal } from "@/components/ScrollReveal";
import { useExperienceQuery, useProjectsQuery, useSkillsQuery } from "@/hooks/usePublicContent";

function yearsOfExperience(startDates: (string | null)[]): number {
  const valid = startDates.filter((d): d is string => Boolean(d)).map((d) => new Date(d));
  if (valid.length === 0) return 0;
  const earliest = valid.reduce((a, b) => (a < b ? a : b));
  const years = (Date.now() - earliest.getTime()) / (1000 * 60 * 60 * 24 * 365.25);
  return Math.max(1, Math.round(years));
}

export function StatsStrip() {
  const { data: projects } = useProjectsQuery();
  const { data: skills } = useSkillsQuery();
  const { data: experience } = useExperienceQuery();

  const stats = [
    { label: "Projects shipped", value: projects?.length ?? 0, suffix: "" },
    { label: "Technologies", value: skills?.length ?? 0, suffix: "+" },
    {
      label: "Years building",
      value: yearsOfExperience((experience ?? []).map((e) => e.startDate)),
      suffix: "+",
    },
  ];

  return (
    <div className="border-y border-border bg-surface/30 px-6 py-10">
      <ScrollReveal>
        <div className="mx-auto grid max-w-6xl grid-cols-3 gap-6 text-center">
          {stats.map((stat) => (
            <div key={stat.label}>
              <p className="font-[var(--font-display)] text-4xl text-signal sm:text-5xl">
                <AnimatedCounter value={stat.value} suffix={stat.suffix} />
              </p>
              <p className="mt-2 font-mono text-xs uppercase tracking-widest text-ink-faint">
                {stat.label}
              </p>
            </div>
          ))}
        </div>
      </ScrollReveal>
    </div>
  );
}

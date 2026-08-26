import { SectionLabel } from "@/components/SectionLabel";
import { skillCategoryLabels, skills, type SkillCategory, type SkillLevel } from "@/data/skills";

const categoryOrder: SkillCategory[] = [
  "frontend",
  "backend",
  "data",
  "ai",
  "security",
  "infrastructure",
];

const levelDots: Record<SkillLevel, number> = {
  learning: 1,
  proficient: 2,
  advanced: 3,
};

export function Skills() {
  return (
    <section id="skills" className="grid-field-fine relative px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index="03" label="Skills" />
        <h2 className="max-w-2xl font-[var(--font-display)] text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          The toolbox, grouped by what it's for.
        </h2>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {categoryOrder.map((category) => {
            const items = skills.filter((s) => s.category === category);
            if (items.length === 0) return null;
            return (
              <div
                key={category}
                className="rounded-lg border border-border bg-surface/40 p-6"
              >
                <h3 className="font-mono text-xs uppercase tracking-widest text-signal">
                  {skillCategoryLabels[category]}
                </h3>
                <ul className="mt-4 space-y-3">
                  {items.map((skill) => (
                    <li key={skill.name} className="flex items-center justify-between gap-3">
                      <span className="text-sm text-ink">{skill.name}</span>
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
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

import type { Project } from "@/types/content";

export function FeaturedProjectCard({ project, index }: { project: Project; index: number }) {
  return (
    <article className="panel-corners group relative overflow-hidden rounded-lg border border-border bg-surface/60 p-8 transition-all duration-300 hover:-translate-y-1 hover:border-signal-dim hover:shadow-[0_12px_40px_-12px_rgba(94,234,212,0.15)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-ink-faint">
            {String(index).padStart(2, "0")} / {project.year}
          </p>
          <h3 className="mt-2 font-[var(--font-display)] text-3xl text-ink">{project.title}</h3>
        </div>
        <span className="rounded-full border border-amber/40 bg-amber-soft px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-amber">
          Flagship
        </span>
      </div>

      <p className="mt-4 max-w-xl text-ink-muted">{project.description}</p>

      <ul className="mt-6 space-y-2">
        {project.features.map((feature) => (
          <li key={feature} className="flex gap-3 text-sm text-ink-muted">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-signal" aria-hidden />
            {feature}
          </li>
        ))}
      </ul>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <span
              key={tech}
              className="rounded border border-border-strong px-2.5 py-1 font-mono text-xs text-ink-muted"
            >
              {tech}
            </span>
          ))}
        </div>
        <div className="flex gap-4 font-mono text-sm">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="text-ink-muted transition-colors hover:text-signal"
            >
              Source →
            </a>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="text-signal transition-colors hover:text-signal-dim"
            >
              Live →
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

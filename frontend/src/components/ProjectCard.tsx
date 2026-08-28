import type { Project } from "@/types/content";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group flex flex-col justify-between rounded-lg border border-border bg-surface/40 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-signal-dim hover:shadow-[0_12px_32px_-14px_rgba(94,234,212,0.15)]">
      <div>
        <div className="flex items-center justify-between">
          <h3 className="font-[var(--font-display)] text-xl text-ink">{project.title}</h3>
          <span className="font-mono text-xs text-ink-faint">{project.year}</span>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-ink-muted">{project.description}</p>
      </div>

      <div className="mt-6">
        <div className="flex flex-wrap gap-2">
          {project.technologies.map((tech) => (
            <span key={tech} className="font-mono text-[11px] text-ink-faint">
              {tech}
              {tech !== project.technologies[project.technologies.length - 1] && (
                <span className="ml-2 text-border-strong">·</span>
              )}
            </span>
          ))}
        </div>
        <div className="mt-4 flex gap-4 font-mono text-xs">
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

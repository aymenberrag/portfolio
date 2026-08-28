import { FeaturedProjectCard } from "@/components/FeaturedProjectCard";
import { ProjectCard } from "@/components/ProjectCard";
import { SectionLabel } from "@/components/SectionLabel";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SkeletonCard } from "@/components/SkeletonCard";
import { useProjectsQuery } from "@/hooks/usePublicContent";

export function Projects() {
  const { data: projects, isLoading, isError } = useProjectsQuery();

  const featured = (projects ?? []).filter((p) => p.featured).sort((a, b) => a.priority - b.priority);
  const secondary = (projects ?? [])
    .filter((p) => !p.featured)
    .sort((a, b) => a.priority - b.priority);

  return (
    <section id="projects" className="relative px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index="02" label="Projects" />
        <h2 className="max-w-2xl font-[var(--font-display)] text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          Shipped systems, not tutorials.
        </h2>
        <p className="mt-4 max-w-2xl text-ink-muted">
          Each project pairs a working product with a deliberate backend architecture — auth,
          data modeling, and where relevant, an AI layer kept off the client.
        </p>

        {isLoading && (
          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            <SkeletonCard className="h-64" />
            <SkeletonCard className="h-64" />
          </div>
        )}

        {isError && (
          <p className="mt-14 rounded-lg border border-border bg-surface/40 p-6 text-sm text-ink-muted">
            Couldn't load projects right now — the API may be unreachable. Try refreshing.
          </p>
        )}

        {!isLoading && !isError && projects && projects.length === 0 && (
          <p className="mt-14 rounded-lg border border-dashed border-border p-8 text-center text-sm text-ink-faint">
            No published projects yet.
          </p>
        )}

        {!isLoading && !isError && featured.length > 0 && (
          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            {featured.map((project, i) => (
              <ScrollReveal key={project.id} delay={i * 0.08}>
                <FeaturedProjectCard project={project} index={i + 1} />
              </ScrollReveal>
            ))}
          </div>
        )}

        {!isLoading && !isError && secondary.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {secondary.map((project, i) => (
              <ScrollReveal key={project.id} delay={i * 0.06}>
                <ProjectCard project={project} />
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

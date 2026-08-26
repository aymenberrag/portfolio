import { FeaturedProjectCard } from "@/components/FeaturedProjectCard";
import { ProjectCard } from "@/components/ProjectCard";
import { SectionLabel } from "@/components/SectionLabel";
import { featuredProjects, secondaryProjects } from "@/data/projects";

export function Projects() {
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

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {featuredProjects.map((project, i) => (
            <FeaturedProjectCard key={project.id} project={project} index={i + 1} />
          ))}
        </div>

        {secondaryProjects.length > 0 && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {secondaryProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

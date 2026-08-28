import { SectionLabel } from "@/components/SectionLabel";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SkeletonCard } from "@/components/SkeletonCard";
import { useServicesQuery } from "@/hooks/usePublicContent";
import { resolveTechIcon } from "@/lib/techIcons";

export function Services() {
  const { data: services, isLoading, isError } = useServicesQuery();

  if (!isLoading && !isError && (services ?? []).length === 0) return null;

  return (
    <section id="services" className="relative px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index="04" label="Services" />
        <h2 className="max-w-2xl font-[var(--font-display)] text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          What I can build for you.
        </h2>

        {isLoading && (
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <SkeletonCard className="h-40" />
            <SkeletonCard className="h-40" />
            <SkeletonCard className="h-40" />
          </div>
        )}

        {!isLoading && !isError && (
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {(services ?? []).map((service, i) => {
              const Icon = resolveTechIcon(service.iconKey);
              return (
                <ScrollReveal key={service.id} delay={i * 0.06}>
                  <div className="group rounded-lg border border-border bg-surface/40 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-signal-dim">
                    <Icon
                      className="h-6 w-6 text-signal transition-transform duration-300 group-hover:scale-110"
                      aria-hidden
                    />
                    <h3 className="mt-4 font-[var(--font-display)] text-lg text-ink">
                      {service.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      {service.description}
                    </p>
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

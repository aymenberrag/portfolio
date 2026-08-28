import { motion } from "framer-motion";
import { MagneticButton } from "@/components/MagneticButton";
import { site } from "@/data/site";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useProfileQuery } from "@/hooks/usePublicContent";

const stackRows = [site.stack.frontend, site.stack.backend, site.stack.data];

function pick(value: string | null | undefined, fallback: string) {
  return value && value.trim().length > 0 ? value : fallback;
}

export function Hero() {
  const reducedMotion = useReducedMotion();
  const { data: profile } = useProfileQuery();

  const name = pick(profile?.name, site.name);
  const title = pick(profile?.title, site.role);
  const introduction = pick(profile?.introduction, site.tagline);
  const availability = pick(profile?.availability, site.availability);

  const fadeUp = (delay: number) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <section
      id="top"
      className="grid-field relative flex min-h-screen flex-col justify-center overflow-hidden px-6 pt-24"
    >
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_0%,rgba(94,234,212,0.08),transparent)]"
        aria-hidden
      />
      <div className="mx-auto w-full max-w-6xl">
        <motion.p
          {...fadeUp(0)}
          className="mb-6 font-mono text-xs uppercase tracking-[0.3em] text-signal"
        >
          {availability}
        </motion.p>

        <motion.h1
          {...fadeUp(0.08)}
          className="font-[var(--font-display)] text-5xl font-medium leading-[1.05] tracking-tight text-ink sm:text-6xl md:text-7xl"
        >
          {name}
          <span className="block text-ink-muted">{title}</span>
        </motion.h1>

        <motion.p
          {...fadeUp(0.16)}
          className="mt-8 max-w-2xl text-lg leading-relaxed text-ink-muted"
        >
          {introduction}
        </motion.p>

        <motion.div {...fadeUp(0.24)} className="mt-10 flex flex-wrap items-center gap-4">
          <MagneticButton href="#architecture" variant="solid">
            See how it&apos;s built →
          </MagneticButton>
          <MagneticButton href="#projects" variant="outline">
            View projects
          </MagneticButton>
        </motion.div>

        <motion.div
          {...fadeUp(0.32)}
          className="mt-16 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3"
        >
          {stackRows.map((row, i) => (
            <div key={i} className="bg-surface px-5 py-4">
              <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-ink-faint">
                {["frontend", "backend", "data"][i]}
              </p>
              <p className="font-mono text-sm text-ink-muted">{row.join(" · ")}</p>
            </div>
          ))}
        </motion.div>
      </div>

      <div className="pointer-events-none absolute bottom-8 left-1/2 -translate-x-1/2 font-mono text-[10px] uppercase tracking-widest text-ink-faint">
        scroll to inspect the system ↓
      </div>
    </section>
  );
}

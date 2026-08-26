import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { architectureEdges, architectureLayers, type ArchLayer } from "@/data/architecture";
import { SectionLabel } from "@/components/SectionLabel";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const VIEW_W = 100;
const VIEW_H = 100;

function layerById(id: string): ArchLayer {
  const layer = architectureLayers.find((l) => l.id === id);
  if (!layer) throw new Error(`Unknown architecture layer: ${id}`);
  return layer;
}

export function ArchitectureDiagram() {
  const [activeId, setActiveId] = useState<string>("flask");
  const active = layerById(activeId);
  const reducedMotion = useReducedMotion();

  return (
    <section id="architecture" className="grid-field-fine relative px-6 py-28">
      <div className="mx-auto max-w-6xl">
        <SectionLabel index="01" label="Request lifecycle" />
        <h2 className="max-w-2xl font-[var(--font-display)] text-3xl font-medium tracking-tight text-ink sm:text-4xl">
          One request, six layers, zero exposed secrets.
        </h2>
        <p className="mt-4 max-w-2xl text-ink-muted">
          This is the actual path a request takes through this site — click a node to see what
          that layer is responsible for, and the real code behind it.
        </p>

        <div className="mt-14 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <div className="panel-corners rounded-lg border border-border bg-surface/60 p-4">
            <svg
              viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
              className="h-auto w-full"
              role="img"
              aria-label="Diagram of the request lifecycle from React frontend through the Flask API to PostgreSQL and the AI provider"
            >
              {architectureEdges.map(([fromId, toId]) => {
                const from = layerById(fromId);
                const to = layerById(toId);
                const isActiveEdge = fromId === activeId || toId === activeId;
                return (
                  <line
                    key={`${fromId}-${toId}`}
                    x1={from.x}
                    y1={from.y}
                    x2={to.x}
                    y2={to.y}
                    stroke={isActiveEdge ? "var(--color-signal)" : "var(--color-border-strong)"}
                    strokeWidth={isActiveEdge ? 0.6 : 0.35}
                    strokeDasharray={isActiveEdge && !reducedMotion ? "3 2" : undefined}
                    className={isActiveEdge && !reducedMotion ? "animate-scan" : ""}
                  />
                );
              })}

              {architectureLayers.map((layer) => {
                const isActive = layer.id === activeId;
                return (
                  <g
                    key={layer.id}
                    transform={`translate(${layer.x}, ${layer.y})`}
                    className="cursor-pointer"
                    onClick={() => setActiveId(layer.id)}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isActive}
                    aria-label={`${layer.label}, ${layer.sublabel}`}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") setActiveId(layer.id);
                    }}
                  >
                    <circle
                      r={isActive ? 4.2 : 3.2}
                      fill={isActive ? "var(--color-signal)" : "var(--color-surface-raised)"}
                      stroke={isActive ? "var(--color-signal)" : "var(--color-border-strong)"}
                      strokeWidth={0.4}
                      className="transition-all duration-200"
                    />
                    <text
                      y={-7}
                      textAnchor="middle"
                      fontSize={3.1}
                      fontFamily="var(--font-mono)"
                      fill={isActive ? "var(--color-signal)" : "var(--color-ink-muted)"}
                    >
                      {layer.label}
                    </text>
                    <text
                      y={9.5}
                      textAnchor="middle"
                      fontSize={2.2}
                      fontFamily="var(--font-mono)"
                      fill="var(--color-ink-faint)"
                    >
                      {layer.sublabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="panel-corners flex flex-col rounded-lg border border-border bg-surface/60 p-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={reducedMotion ? undefined : { opacity: 0, y: 8 }}
                animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}
                exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="flex flex-1 flex-col"
              >
                <p className="font-mono text-xs uppercase tracking-widest text-signal">
                  {active.sublabel}
                </p>
                <h3 className="mt-1 font-[var(--font-display)] text-2xl text-ink">
                  {active.label}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-ink-muted">{active.detail}</p>
                <pre className="mt-6 overflow-x-auto rounded-md border border-border bg-bg p-4 font-mono text-xs leading-relaxed text-signal-dim">
                  <code>{active.snippet}</code>
                </pre>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

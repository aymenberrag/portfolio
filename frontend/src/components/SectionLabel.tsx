export function SectionLabel({ index, label }: { index: string; label: string }) {
  return (
    <div className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.2em] text-signal">
      <span className="h-px w-8 bg-signal-dim" aria-hidden />
      <span>{index}</span>
      <span className="text-ink-faint">/</span>
      <span className="text-ink-muted">{label}</span>
    </div>
  );
}

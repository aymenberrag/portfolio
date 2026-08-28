export function EmptyState({ label, onCreate }: { label: string; onCreate: () => void }) {
  return (
    <div className="rounded-lg border border-dashed border-border py-16 text-center">
      <p className="text-sm text-ink-muted">No {label.toLowerCase()} yet.</p>
      <button
        onClick={onCreate}
        className="mt-4 font-mono text-sm text-signal transition-colors hover:text-signal-dim"
      >
        + Add the first one
      </button>
    </div>
  );
}

import { Modal } from "@/components/admin/Modal";
import { MagneticButton } from "@/components/MagneticButton";

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = "Delete",
  onConfirm,
  onCancel,
  danger = true,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
}) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="text-sm text-ink-muted">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <MagneticButton variant="outline" onClick={onCancel} type="button">
          Cancel
        </MagneticButton>
        <button
          onClick={onConfirm}
          className={`rounded-full px-6 py-3 font-mono text-sm transition-colors ${
            danger
              ? "bg-danger/90 text-bg hover:bg-danger"
              : "bg-signal text-bg hover:bg-signal-dim"
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

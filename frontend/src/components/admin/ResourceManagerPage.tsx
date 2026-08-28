import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FiPlus, FiEdit2, FiTrash2, FiArrowUp, FiArrowDown } from "react-icons/fi";
import {
  createResource,
  deleteResource,
  listResource,
  reorderResource,
  updateResource,
} from "@/lib/adminApi";
import { Modal } from "@/components/admin/Modal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { EmptyState } from "@/components/admin/EmptyState";
import { ResourceForm } from "@/components/admin/ResourceForm";
import { useToast } from "@/context/ToastContext";
import type { AdminResourceConfig } from "@/types/adminResource";

export function ResourceManagerPage<T extends { id: number }>({
  config,
}: {
  config: AdminResourceConfig<T>;
}) {
  const queryClient = useQueryClient();
  const { show } = useToast();
  const queryKey = ["admin", config.name];

  const { data: items, isLoading, isError } = useQuery({
    queryKey,
    queryFn: () => listResource<T>(config.apiBasePath),
  });

  const [modalItem, setModalItem] = useState<T | "new" | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);

  const invalidate = () => queryClient.invalidateQueries({ queryKey });

  const createMutation = useMutation({
    mutationFn: (values: Record<string, unknown>) => createResource(config.apiBasePath, values),
    onSuccess: () => {
      invalidate();
      show(`${config.singularLabel} created.`, "success");
      setModalItem(null);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, values }: { id: number; values: Record<string, unknown> }) =>
      updateResource(config.apiBasePath, id, values),
    onSuccess: () => {
      invalidate();
      show(`${config.singularLabel} updated.`, "success");
      setModalItem(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteResource(config.apiBasePath, id),
    onSuccess: () => {
      invalidate();
      show(`${config.singularLabel} deleted.`, "success");
      setDeleteTarget(null);
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds: number[]) => reorderResource(config.apiBasePath, orderedIds),
    onSuccess: invalidate,
  });

  const move = (index: number, direction: -1 | 1) => {
    if (!items) return;
    const next = [...items];
    const swapWith = index + direction;
    if (swapWith < 0 || swapWith >= next.length) return;
    [next[index], next[swapWith]] = [next[swapWith], next[index]];
    reorderMutation.mutate(next.map((i) => i.id));
  };

  const handleSubmit = async (values: Record<string, unknown>) => {
    const payload = config.toApiPayload ? config.toApiPayload(values) : values;
    if (modalItem === "new") {
      await createMutation.mutateAsync(payload);
    } else if (modalItem) {
      await updateMutation.mutateAsync({ id: modalItem.id, values: payload });
    }
  };

  return (
    <div>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl text-ink">{config.pluralLabel}</h1>
          <p className="mt-1 text-sm text-ink-muted">
            Manage {config.pluralLabel.toLowerCase()} shown on the live site.
          </p>
        </div>
        <button
          onClick={() => setModalItem("new")}
          className="flex items-center gap-2 rounded-full bg-signal px-5 py-2.5 font-mono text-sm text-bg transition-colors hover:bg-signal-dim"
        >
          <FiPlus className="h-4 w-4" /> Add
        </button>
      </div>

      {isLoading && <p className="font-mono text-sm text-ink-faint">Loading…</p>}
      {isError && (
        <p className="rounded-lg border border-border bg-surface/40 p-6 text-sm text-danger">
          Couldn't load {config.pluralLabel.toLowerCase()}.
        </p>
      )}

      {!isLoading && !isError && (items ?? []).length === 0 && (
        <EmptyState label={config.pluralLabel} onCreate={() => setModalItem("new")} />
      )}

      {!isLoading && !isError && (items ?? []).length > 0 && (
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface/60 font-mono text-xs uppercase tracking-wider text-ink-faint">
                {config.supportsOrdering && <th className="w-16 px-4 py-3">Order</th>}
                {config.columns.map((col) => (
                  <th key={col.header} className={`px-4 py-3 ${col.className ?? ""}`}>
                    {col.header}
                  </th>
                ))}
                {config.supportsPublishing && <th className="px-4 py-3">Status</th>}
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(items ?? []).map((item, index) => (
                <tr key={item.id} className="border-b border-border last:border-0 hover:bg-surface/40">
                  {config.supportsOrdering && (
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <button
                          onClick={() => move(index, -1)}
                          disabled={index === 0}
                          className="text-ink-faint hover:text-signal disabled:opacity-30"
                          aria-label="Move up"
                        >
                          <FiArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => move(index, 1)}
                          disabled={index === (items?.length ?? 0) - 1}
                          className="text-ink-faint hover:text-signal disabled:opacity-30"
                          aria-label="Move down"
                        >
                          <FiArrowDown className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  )}
                  {config.columns.map((col) => (
                    <td key={col.header} className={`px-4 py-3 ${col.className ?? ""}`}>
                      {col.render(item)}
                    </td>
                  ))}
                  {config.supportsPublishing && (
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider ${
                          config.isPublished?.(item)
                            ? "bg-signal-soft text-signal"
                            : "bg-surface-raised text-ink-faint"
                        }`}
                      >
                        {config.isPublished?.(item) ? "Published" : "Draft"}
                      </span>
                      {config.supportsFeatured && config.isFeatured?.(item) && (
                        <span className="ml-2 rounded-full bg-amber-soft px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-amber">
                          Featured
                        </span>
                      )}
                    </td>
                  )}
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-3">
                      <button
                        onClick={() => setModalItem(item)}
                        className="text-ink-faint hover:text-signal"
                        aria-label={`Edit ${config.itemLabel(item)}`}
                      >
                        <FiEdit2 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeleteTarget(item)}
                        className="text-ink-faint hover:text-danger"
                        aria-label={`Delete ${config.itemLabel(item)}`}
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={modalItem !== null}
        onClose={() => setModalItem(null)}
        title={modalItem === "new" ? `Add ${config.singularLabel}` : `Edit ${config.singularLabel}`}
      >
        {modalItem !== null && (
          <ResourceForm
            fields={config.fields}
            initialValues={
              modalItem === "new" ? config.emptyFormValues : config.toFormValues(modalItem)
            }
            onSubmit={handleSubmit}
            onCancel={() => setModalItem(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title={`Delete ${config.singularLabel.toLowerCase()}?`}
        message={
          deleteTarget
            ? `"${config.itemLabel(deleteTarget)}" will be permanently removed from the live site. This can't be undone.`
            : ""
        }
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

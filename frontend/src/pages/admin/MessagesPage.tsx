import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FiMail, FiTrash2, FiArchive, FiInbox, FiExternalLink } from "react-icons/fi";
import {
  deleteMessage,
  getMessage,
  listMessages,
  markMessageArchived,
  markMessageRead,
  markMessageReplied,
} from "@/lib/adminApi";
import { Modal } from "@/components/admin/Modal";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useToast } from "@/context/ToastContext";
import type { ContactMessageDetail, ContactMessageSummary } from "@/types/content";

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function MessagesPage() {
  const queryClient = useQueryClient();
  const { show } = useToast();
  const [page, setPage] = useState(1);
  const [showArchived, setShowArchived] = useState(false);
  const [openMessageId, setOpenMessageId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ContactMessageSummary | null>(null);

  const listQueryKey = ["admin", "messages", page, showArchived];

  const { data, isLoading, isError } = useQuery({
    queryKey: listQueryKey,
    queryFn: () => listMessages({ page, perPage: 20, archived: showArchived }),
  });

  const invalidateList = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "messages"] });
  };

  const openMessageQuery = useQuery({
    queryKey: ["admin", "message", openMessageId],
    queryFn: () => getMessage(openMessageId as number),
    enabled: openMessageId !== null,
  });

  const readMutation = useMutation({
    mutationFn: ({ id, read }: { id: number; read: boolean }) => markMessageRead(id, read),
    onSuccess: (_data, variables) => {
      invalidateList();
      queryClient.invalidateQueries({ queryKey: ["admin", "message", variables.id] });
    },
  });

  const archiveMutation = useMutation({
    mutationFn: ({ id, archived }: { id: number; archived: boolean }) =>
      markMessageArchived(id, archived),
    onSuccess: (_data, variables) => {
      invalidateList();
      queryClient.invalidateQueries({ queryKey: ["admin", "message", variables.id] });
      show(variables.archived ? "Message archived." : "Message restored.", "success");
    },
  });

  const repliedMutation = useMutation({
    mutationFn: (id: number) => markMessageReplied(id),
    onSuccess: (_data, id) => {
      invalidateList();
      queryClient.invalidateQueries({ queryKey: ["admin", "message", id] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteMessage(id),
    onSuccess: () => {
      invalidateList();
      setDeleteTarget(null);
      setOpenMessageId(null);
      show("Message deleted.", "success");
    },
  });

  // Opening the query itself already marks it read on the backend (see
  // adminApi.getMessage) — invalidate the list once that succeeds so the
  // unread dot disappears without a separate mutation call.
  useEffect(() => {
    if (!openMessageQuery.data?.isRead) return;
    const cachedSummary = data?.items.find((m) => m.id === openMessageQuery.data?.id);
    if (cachedSummary && !cachedSummary.isRead) {
      invalidateList();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openMessageQuery.data]);

  const detail: ContactMessageDetail | undefined = openMessageQuery.data;

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-[var(--font-display)] text-2xl text-ink">Messages</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {data ? `${data.unreadCount} unread` : "Loading…"}
          </p>
        </div>
        <button
          onClick={() => {
            setShowArchived((prev) => !prev);
            setPage(1);
          }}
          className={`flex items-center gap-2 rounded-full border px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
            showArchived
              ? "border-signal text-signal"
              : "border-border-strong text-ink-muted hover:text-ink"
          }`}
        >
          <FiArchive className="h-3.5 w-3.5" />
          {showArchived ? "Showing archived" : "Show archived"}
        </button>
      </div>

      {isLoading && <p className="font-mono text-sm text-ink-faint">Loading…</p>}
      {isError && (
        <p className="rounded-lg border border-border bg-surface/40 p-6 text-sm text-danger">
          Couldn't load messages.
        </p>
      )}

      {!isLoading && !isError && (data?.items.length ?? 0) === 0 && (
        <div className="rounded-lg border border-dashed border-border py-20 text-center">
          <FiInbox className="mx-auto h-8 w-8 text-ink-faint" />
          <p className="mt-4 text-sm text-ink-muted">
            {showArchived ? "No archived messages." : "No messages yet"}
          </p>
        </div>
      )}

      {!isLoading && !isError && (data?.items.length ?? 0) > 0 && (
        <div className="overflow-hidden rounded-lg border border-border">
          {data!.items.map((message) => (
            <button
              key={message.id}
              onClick={() => setOpenMessageId(message.id)}
              className={`flex w-full items-start gap-4 border-b border-border px-5 py-4 text-left transition-colors last:border-0 hover:bg-surface/50 ${
                message.isRead ? "" : "bg-surface/30"
              }`}
            >
              <span
                className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                  message.isRead ? "bg-transparent" : "bg-signal"
                }`}
                aria-label={message.isRead ? "Read" : "Unread"}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <p className={`truncate font-mono text-sm ${message.isRead ? "text-ink-muted" : "text-ink"}`}>
                    {message.name}
                    {message.subject && (
                      <span className="text-ink-faint"> · {message.subject}</span>
                    )}
                  </p>
                  <span className="shrink-0 font-mono text-xs text-ink-faint">
                    {timeAgo(message.createdAt)}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm text-ink-faint">{message.email}</p>
              </div>
              {message.isReplied && (
                <span className="mt-1 shrink-0 rounded-full bg-signal-soft px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-signal">
                  Replied
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {data && data.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between font-mono text-xs text-ink-faint">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="disabled:opacity-30"
          >
            ← Newer
          </button>
          <span>
            Page {data.page} of {data.totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
            disabled={page >= data.totalPages}
            className="disabled:opacity-30"
          >
            Older →
          </button>
        </div>
      )}

      <Modal
        open={openMessageId !== null}
        onClose={() => setOpenMessageId(null)}
        title={detail?.subject || "Message"}
      >
        {openMessageQuery.isLoading && (
          <p className="font-mono text-sm text-ink-faint">Loading…</p>
        )}
        {detail && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-ink">{detail.name}</p>
                <p className="font-mono text-xs text-ink-faint">{detail.email}</p>
              </div>
              <p className="font-mono text-xs text-ink-faint">
                {new Date(detail.createdAt).toLocaleString()}
              </p>
            </div>

            <p className="whitespace-pre-wrap rounded-md border border-border bg-surface px-4 py-3 text-sm leading-relaxed text-ink-muted">
              {detail.message}
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={`mailto:${detail.email}?subject=${encodeURIComponent(
                  detail.subject ? `Re: ${detail.subject}` : "Re: your message",
                )}`}
                onClick={() => repliedMutation.mutate(detail.id)}
                className="flex items-center gap-2 rounded-full bg-signal px-4 py-2 font-mono text-xs text-bg transition-colors hover:bg-signal-dim"
              >
                <FiExternalLink className="h-3.5 w-3.5" /> Reply via email
              </a>
              <button
                onClick={() => readMutation.mutate({ id: detail.id, read: !detail.isRead })}
                className="flex items-center gap-2 rounded-full border border-border-strong px-4 py-2 font-mono text-xs text-ink-muted transition-colors hover:text-ink"
              >
                <FiMail className="h-3.5 w-3.5" />
                Mark as {detail.isRead ? "unread" : "read"}
              </button>
              <button
                onClick={() =>
                  archiveMutation.mutate({ id: detail.id, archived: !detail.isArchived })
                }
                className="flex items-center gap-2 rounded-full border border-border-strong px-4 py-2 font-mono text-xs text-ink-muted transition-colors hover:text-ink"
              >
                <FiArchive className="h-3.5 w-3.5" />
                {detail.isArchived ? "Unarchive" : "Archive"}
              </button>
              <button
                onClick={() => {
                  const summary = data?.items.find((m) => m.id === detail.id);
                  setDeleteTarget(
                    summary ?? {
                      id: detail.id,
                      name: detail.name,
                      email: detail.email,
                      subject: detail.subject,
                      preview: detail.message.slice(0, 80),
                      createdAt: detail.createdAt,
                      isRead: detail.isRead,
                      isReplied: detail.isReplied,
                      isArchived: detail.isArchived,
                    },
                  );
                }}
                className="ml-auto flex items-center gap-2 rounded-full border border-danger/40 px-4 py-2 font-mono text-xs text-danger transition-colors hover:bg-danger/10"
              >
                <FiTrash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete message?"
        message={
          deleteTarget
            ? `The message from "${deleteTarget.name}" will be permanently deleted. This can't be undone.`
            : ""
        }
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

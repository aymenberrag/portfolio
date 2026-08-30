import { ApiError } from "@/lib/api";
import type { ContactMessageDetail, ContactMessagesPage } from "@/types/content";

const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, "") ?? "";

// The access token lives here — a module-level variable, not React state
// and not localStorage/sessionStorage. It's held only in memory, is lost
// on a hard refresh by design, and is restored via a silent call to
// /api/admin/auth/refresh (which reads the httpOnly cookie) on app boot.
let accessToken: string | null = null;
let csrfRefreshToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

// flask-jwt-extended exposes the refresh CSRF token in a JS-readable
// cookie (csrf_refresh_token) specifically so it can be echoed back as a
// header — that's the "double submit" half of CSRF protection. The
// refresh token itself stays in an httpOnly cookie the browser sends
// automatically and JS never touches.
function getRefreshCsrfToken(): string | null {
  return csrfRefreshToken ?? readCookie("csrf_refresh_token");
}

type RequestOptions = RequestInit & { skipAuthRetry?: boolean };

async function adminRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (!(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include", // send/receive the httpOnly refresh + CSRF cookies
  });

  if (res.status === 401 && !options.skipAuthRetry) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      return adminRequest<T>(path, { ...options, skipAuthRetry: true });
    }
  }

  const text = await res.text();
  const body = text ? safeJsonParse(text) : null;

  if (!res.ok) {
    const message =
      (body && typeof body === "object" && "error" in body
        ? String((body as { error: unknown }).error)
        : undefined) ?? `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status);
  }

  return body as T;
}

function safeJsonParse(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function tryRefresh(): Promise<boolean> {
  const csrf = getRefreshCsrfToken();
  if (!csrf) return false;

  const res = await fetch(`${API_BASE}/api/admin/auth/refresh`, {
    method: "POST",
    credentials: "include",
    headers: { "X-CSRF-Token": csrf },
  });
  if (!res.ok) return false;

  const body = (await res.json()) as { accessToken: string };
  setAccessToken(body.accessToken);
  return true;
}

export type AdminUser = { id: number; email: string };

export async function login(email: string, password: string) {
  const body = await adminRequest<{ user: AdminUser; accessToken: string }>(
    "/api/admin/auth/login",
    { method: "POST", body: JSON.stringify({ email, password }), skipAuthRetry: true },
  );
  setAccessToken(body.accessToken);
  csrfRefreshToken = readCookie("csrf_refresh_token");
  return body.user;
}

export async function logout() {
  await adminRequest("/api/admin/auth/logout", { method: "POST", skipAuthRetry: true }).catch(
    () => undefined,
  );
  setAccessToken(null);
  csrfRefreshToken = null;
}

export async function fetchCurrentUser(): Promise<AdminUser | null> {
  // On app boot there's no access token yet — go straight for a refresh
  // rather than calling /me first and eating a guaranteed 401.
  if (!accessToken) {
    const refreshed = await tryRefresh();
    if (!refreshed) return null;
  }
  try {
    const body = await adminRequest<{ user: AdminUser }>("/api/admin/auth/me");
    return body.user;
  } catch {
    return null;
  }
}

// --- Generic resource CRUD -------------------------------------------
// Mirrors the backend's generic CRUD factory — one implementation shared
// by every admin-managed resource instead of eight near-identical copies.

export function listResource<T>(resourcePath: string) {
  return adminRequest<T[]>(resourcePath);
}

export function createResource<T>(resourcePath: string, data: Record<string, unknown>) {
  return adminRequest<T>(resourcePath, { method: "POST", body: JSON.stringify(data) });
}

export function updateResource<T>(
  resourcePath: string,
  id: number,
  data: Record<string, unknown>,
) {
  return adminRequest<T>(`${resourcePath}/${id}`, { method: "PUT", body: JSON.stringify(data) });
}

export function deleteResource(resourcePath: string, id: number) {
  return adminRequest<void>(`${resourcePath}/${id}`, { method: "DELETE" });
}

export function reorderResource(resourcePath: string, orderedIds: number[]) {
  return adminRequest<{ reordered: boolean }>(`${resourcePath}/reorder`, {
    method: "POST",
    body: JSON.stringify({ orderedIds }),
  });
}

export function getSingleton<T>(resourcePath: string) {
  return adminRequest<T>(resourcePath);
}

export function updateSingleton<T>(resourcePath: string, data: Record<string, unknown>) {
  return adminRequest<T>(resourcePath, { method: "PUT", body: JSON.stringify(data) });
}

export async function uploadImage(file: File): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append("file", file);
  return adminRequest<{ url: string }>("/api/admin/uploads", { method: "POST", body: formData });
}

// --- Contact message inbox ---------------------------------------------
// A bespoke set of calls rather than the generic listResource/etc helpers
// above: this resource is paginated, admin never creates a message, and
// opening one has a side effect (marks it read) — genuinely different
// shape from the six list-type content resources.

export function listMessages(params: { page?: number; perPage?: number; archived?: boolean } = {}) {
  const query = new URLSearchParams();
  if (params.page) query.set("page", String(params.page));
  if (params.perPage) query.set("perPage", String(params.perPage));
  if (params.archived) query.set("archived", "true");
  const qs = query.toString();
  return adminRequest<ContactMessagesPage>(`/api/admin/messages${qs ? `?${qs}` : ""}`);
}

export function getUnreadCount() {
  return adminRequest<{ unreadCount: number }>("/api/admin/messages/unread-count");
}

export function getMessage(id: number) {
  // Marks the message read as a side effect on the backend — intentional,
  // matches "opening a message marks it read".
  return adminRequest<ContactMessageDetail>(`/api/admin/messages/${id}`);
}

export function markMessageRead(id: number, read: boolean) {
  return adminRequest<ContactMessageDetail>(
    `/api/admin/messages/${id}/${read ? "read" : "unread"}`,
    { method: "PATCH" },
  );
}

export function markMessageArchived(id: number, archived: boolean) {
  return adminRequest<ContactMessageDetail>(
    `/api/admin/messages/${id}/${archived ? "archive" : "unarchive"}`,
    { method: "PATCH" },
  );
}

export function markMessageReplied(id: number) {
  return adminRequest<ContactMessageDetail>(`/api/admin/messages/${id}/replied`, {
    method: "PATCH",
  });
}

export function deleteMessage(id: number) {
  return adminRequest<void>(`/api/admin/messages/${id}`, { method: "DELETE" });
}

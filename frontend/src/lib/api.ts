// Base URL resolution:
// - In dev, Vite proxies /api to the local Flask server (see vite.config.ts).
// - In prod, VITE_API_URL points at the deployed backend origin.
// Only VITE_-prefixed values are used here deliberately: Vite inlines them
// into the client bundle, so nothing secret may ever live behind this name.
const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, "") ?? "";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  let body: unknown = null;
  const text = await res.text();
  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!res.ok) {
    const message =
      (body && typeof body === "object" && "error" in body
        ? String((body as { error: unknown }).error)
        : undefined) ?? `Request failed with status ${res.status}`;
    throw new ApiError(message, res.status);
  }

  return body as T;
}

export type ContactPayload = {
  name: string;
  email: string;
  subject?: string;
  message: string;
  // Honeypot field — real users never fill this in. If it's non-empty,
  // the backend silently drops the submission as a bot.
  company_website?: string;
};

export type ContactResponse = {
  id: number;
  received_at: string;
};

export function submitContact(payload: ContactPayload) {
  return request<ContactResponse>("/api/contact", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export type AskPayload = {
  question: string;
};

export type AskResponse = {
  answer: string;
};

export function askAboutAymen(payload: AskPayload) {
  return request<AskResponse>("/api/ai/ask", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function checkHealth() {
  return request<{ status: string }>("/api/health");
}

// --- Public content reads (feeds the now-dynamic public portfolio) ----

export function getProjects() {
  return request<import("@/types/content").Project[]>("/api/projects");
}

export function getSkills() {
  return request<import("@/types/content").Skill[]>("/api/skills");
}

export function getExperience() {
  return request<import("@/types/content").Experience[]>("/api/experience");
}

export function getEducation() {
  return request<import("@/types/content").Education[]>("/api/education");
}

export function getServices() {
  return request<import("@/types/content").Service[]>("/api/services");
}

export function getSocials() {
  return request<import("@/types/content").SocialLink[]>("/api/socials");
}

export function getProfile() {
  return request<import("@/types/content").Profile>("/api/profile");
}

export function getSiteSettings() {
  return request<import("@/types/content").SiteSettings>("/api/settings");
}

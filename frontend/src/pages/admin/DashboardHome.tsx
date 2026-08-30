import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  FiFolder,
  FiCode,
  FiBriefcase,
  FiBookOpen,
  FiLayers,
  FiLink,
  FiMail,
} from "react-icons/fi";
import { listResource, getUnreadCount } from "@/lib/adminApi";

const cards = [
  { key: "projects", label: "Projects", icon: FiFolder, path: "/api/admin/projects", to: "/admin/dashboard/projects" },
  { key: "skills", label: "Skills", icon: FiCode, path: "/api/admin/skills", to: "/admin/dashboard/skills" },
  { key: "experience", label: "Experience", icon: FiBriefcase, path: "/api/admin/experience", to: "/admin/dashboard/experience" },
  { key: "education", label: "Education", icon: FiBookOpen, path: "/api/admin/education", to: "/admin/dashboard/education" },
  { key: "services", label: "Services", icon: FiLayers, path: "/api/admin/services", to: "/admin/dashboard/services" },
  { key: "socials", label: "Social links", icon: FiLink, path: "/api/admin/socials", to: "/admin/dashboard/socials" },
];

function UnreadMessagesCard() {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "messages", "unread-count"],
    queryFn: getUnreadCount,
  });
  const unread = data?.unreadCount ?? 0;

  return (
    <Link
      to="/admin/dashboard/messages"
      className={`group rounded-lg border p-6 transition-all duration-200 hover:-translate-y-0.5 ${
        unread > 0
          ? "border-signal-dim bg-signal-soft"
          : "border-border bg-surface/40 hover:border-signal-dim"
      }`}
    >
      <FiMail className={unread > 0 ? "h-5 w-5 text-signal" : "h-5 w-5 text-signal"} aria-hidden />
      <p className="mt-4 font-[var(--font-display)] text-3xl text-ink">
        {isLoading ? "—" : unread}
      </p>
      <p className="mt-1 font-mono text-xs uppercase tracking-widest text-ink-faint">
        {isLoading ? "Messages" : `Messages: ${unread} unread`}
      </p>
    </Link>
  );
}

function CountCard({ card }: { card: (typeof cards)[number] }) {
  const { data, isLoading } = useQuery({
    queryKey: ["admin", card.key],
    queryFn: () => listResource<unknown[]>(card.path),
  });

  return (
    <Link
      to={card.to}
      className="group rounded-lg border border-border bg-surface/40 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-signal-dim"
    >
      <card.icon className="h-5 w-5 text-signal" aria-hidden />
      <p className="mt-4 font-[var(--font-display)] text-3xl text-ink">
        {isLoading ? "—" : (data?.length ?? 0)}
      </p>
      <p className="mt-1 font-mono text-xs uppercase tracking-widest text-ink-faint">
        {card.label}
      </p>
    </Link>
  );
}

export function DashboardHome() {
  return (
    <div>
      <h1 className="font-[var(--font-display)] text-2xl text-ink">Overview</h1>
      <p className="mt-1 text-sm text-ink-muted">Quick counts across every content type.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <UnreadMessagesCard />
        {cards.map((card) => (
          <CountCard key={card.key} card={card} />
        ))}
      </div>
    </div>
  );
}

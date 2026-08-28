import type { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  FiGrid,
  FiFolder,
  FiCode,
  FiBriefcase,
  FiBookOpen,
  FiLayers,
  FiUser,
  FiLink,
  FiSettings,
  FiLogOut,
  FiExternalLink,
} from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";

const navItems = [
  { to: "/admin/dashboard", label: "Overview", icon: FiGrid, end: true },
  { to: "/admin/dashboard/projects", label: "Projects", icon: FiFolder },
  { to: "/admin/dashboard/skills", label: "Skills", icon: FiCode },
  { to: "/admin/dashboard/experience", label: "Experience", icon: FiBriefcase },
  { to: "/admin/dashboard/education", label: "Education", icon: FiBookOpen },
  { to: "/admin/dashboard/services", label: "Services", icon: FiLayers },
  { to: "/admin/dashboard/profile", label: "Profile", icon: FiUser },
  { to: "/admin/dashboard/socials", label: "Social links", icon: FiLink },
  { to: "/admin/dashboard/settings", label: "Site settings", icon: FiSettings },
];

export function AdminLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { show } = useToast();

  const handleLogout = async () => {
    await logout();
    show("Signed out.", "info");
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-bg text-ink lg:grid-cols-[240px_1fr]">
      <aside className="hidden border-r border-border bg-surface/40 lg:flex lg:flex-col">
        <div className="flex items-center gap-2 border-b border-border px-6 py-5">
          <span className="h-2 w-2 rounded-full bg-signal" aria-hidden />
          <span className="font-mono text-sm text-ink">Admin</span>
        </div>
        <nav className="flex-1 space-y-1 px-3 py-4">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2.5 font-mono text-sm transition-colors ${
                  isActive
                    ? "bg-signal-soft text-signal"
                    : "text-ink-muted hover:bg-surface-raised hover:text-ink"
                }`
              }
            >
              <item.icon className="h-4 w-4 shrink-0" aria-hidden />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-border p-3">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-md px-3 py-2.5 font-mono text-sm text-ink-muted transition-colors hover:bg-surface-raised hover:text-signal"
          >
            <FiExternalLink className="h-4 w-4" aria-hidden />
            View live site
          </a>
          <div className="mt-2 flex items-center justify-between px-3 py-2">
            <span className="truncate font-mono text-xs text-ink-faint">{user?.email}</span>
            <button
              onClick={handleLogout}
              className="text-ink-faint transition-colors hover:text-danger"
              aria-label="Sign out"
              title="Sign out"
            >
              <FiLogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex flex-col">
        <header className="flex items-center justify-between border-b border-border px-6 py-4 lg:hidden">
          <span className="font-mono text-sm text-ink">Admin</span>
          <button
            onClick={handleLogout}
            className="font-mono text-xs text-ink-muted hover:text-danger"
          >
            Sign out
          </button>
        </header>
        <main className="flex-1 px-6 py-8 lg:px-10">{children}</main>
      </div>
    </div>
  );
}

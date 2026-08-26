import { site } from "@/data/site";

export function Footer() {
  return (
    <footer className="border-t border-border px-6 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 font-mono text-xs text-ink-faint sm:flex-row">
        <p>
          © {new Date().getFullYear()} {site.name}. Built with React, Flask, and PostgreSQL.
        </p>
        <a href="#top" className="transition-colors hover:text-signal">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}

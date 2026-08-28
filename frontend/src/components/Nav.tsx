import { useEffect, useState } from "react";
import { site } from "@/data/site";
import { useProfileQuery } from "@/hooks/usePublicContent";

const links = [
  { href: "#architecture", label: "Architecture" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const { data: profile } = useProfileQuery();
  const name = profile?.name && profile.name.trim().length > 0 ? profile.name : site.name;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled ? "bg-bg/85 backdrop-blur border-b border-border" : "border-b border-transparent"
      }`}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <a
          href="#top"
          className="flex items-center gap-2 font-mono text-sm text-ink hover:text-signal"
        >
          <span
            className="inline-block h-2 w-2 animate-pulse-signal rounded-full bg-signal"
            aria-hidden
          />
          {name}
        </a>
        <ul className="hidden items-center gap-8 font-mono text-sm text-ink-muted md:flex">
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="transition-colors hover:text-signal">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href="#contact"
          className="rounded-full border border-border-strong px-4 py-2 font-mono text-xs uppercase tracking-wider text-ink transition-colors hover:border-signal hover:text-signal"
        >
          Get in touch
        </a>
      </nav>
    </header>
  );
}

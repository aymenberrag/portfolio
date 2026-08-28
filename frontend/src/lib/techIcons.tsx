import type { IconType } from "react-icons";
import { FiCpu } from "react-icons/fi";
import {
  SiReact,
  SiTypescript,
  SiJavascript,
  SiPython,
  SiFlask,
  SiDjango,
  SiPostgresql,
  SiSqlite,
  SiDocker,
  SiGit,
  SiGithub,
  SiLinux,
  SiTailwindcss,
  SiVite,
  SiAnthropic,
  SiJsonwebtokens,
  SiRedis,
  SiGnubash,
} from "react-icons/si";
import { FiCode } from "react-icons/fi";

// Keys are freeform text an admin types into the "icon" field — normalized
// (lowercased, spaces/dots stripped) before lookup so "PostgreSQL",
// "postgres", and "postgre-sql" all resolve to the same logo. Falls back
// to a generic code glyph for anything unrecognized rather than
// rendering nothing.
const ICONS: Record<string, IconType> = {
  react: SiReact,
  typescript: SiTypescript,
  javascript: SiJavascript,
  python: SiPython,
  flask: SiFlask,
  django: SiDjango,
  postgresql: SiPostgresql,
  postgres: SiPostgresql,
  sqlite: SiSqlite,
  docker: SiDocker,
  git: SiGit,
  github: SiGithub,
  linux: SiLinux,
  tailwindcss: SiTailwindcss,
  tailwind: SiTailwindcss,
  vite: SiVite,
  openai: FiCpu,
  anthropic: SiAnthropic,
  jwt: SiJsonwebtokens,
  redis: SiRedis,
  bash: SiGnubash,
};

function normalizeKey(key: string): string {
  return key.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function resolveTechIcon(iconKey: string | null | undefined): IconType {
  if (!iconKey) return FiCode;
  return ICONS[normalizeKey(iconKey)] ?? FiCode;
}

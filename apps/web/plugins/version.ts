/**
 * The build's version label: `<git short hash> · <commit date>`
 * (`PG_VERSION` overrides it, e.g. to try the update prompt locally).
 * Cloudflare Workers Builds sets WORKERS_CI_COMMIT_SHA; elsewhere git is
 * asked; without either: "dev · <today>".
 */
import { execSync } from "node:child_process";

function git(args: string): string | null {
  try {
    return (
      execSync(`git ${args}`, { stdio: ["ignore", "pipe", "ignore"] })
        .toString()
        .trim() || null
    );
  } catch {
    return null;
  }
}

export function buildVersion(): string {
  if (process.env.PG_VERSION) return process.env.PG_VERSION;
  const sha =
    process.env.WORKERS_CI_COMMIT_SHA?.slice(0, 7) ??
    git("rev-parse --short=7 HEAD") ??
    "dev";
  const date =
    git("log -1 --format=%cs") ?? new Date().toISOString().slice(0, 10);
  return `${sha} · ${date}`;
}

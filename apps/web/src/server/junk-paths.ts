/**
 * Requests no page of this site can answer — scanners looking for
 * `/.env`, `/wp-login.php`, `/.git/HEAD`…, and built files that are gone
 * (`/assets/<old hash>.js` from a page loaded before a deploy). About half
 * of the Worker's requests in the first days (docs/评估-成本.md §1). They
 * get a plain 404 instead of the rendered 404 page: no server rendering
 * (10–200 ms CPU each), and a script loader gets a real 404 instead of HTML.
 *
 * Real files under /assets/, /images/… are served by Cloudflare before the
 * Worker runs, so reaching the Worker there means the file does not exist.
 * Page addresses never have these extensions (the only routes with a dot are
 * /llms.txt, /llms-full.txt and /sitemap.xml).
 */

/** Directories of static files only (dist/client): no routes below them. */
const STATIC_DIRS = /^\/(?:assets|audio|cursors|icons|images)\//;

/** File types this site never serves from the Worker. */
const JUNK_EXTENSIONS = new Set([
  "7z",
  "asp",
  "aspx",
  "bak",
  "cfg",
  "cgi",
  "conf",
  "config",
  "env",
  "exe",
  "gz",
  "ico",
  "ini",
  "js",
  "json",
  "jsp",
  "log",
  "map",
  "md",
  "old",
  "php",
  "pl",
  "py",
  "rar",
  "sh",
  "sql",
  "swp",
  "tar",
  "yaml",
  "yml",
  "zip",
]);

export function isJunkPath(pathname: string): boolean {
  if (STATIC_DIRS.test(pathname)) return true;
  const segments = pathname.split("/");
  // dotfiles and dot-directories (/.env, /.git/HEAD, /x/.DS_Store), but not /.well-known/
  if (segments.some((s) => s.startsWith(".") && s !== ".well-known"))
    return true;
  if (segments.some((s) => /^(?:wp-|cgi-bin$|phpmyadmin)/i.test(s)))
    return true;
  const last = segments.at(-1) ?? "";
  const dot = last.lastIndexOf(".");
  return dot > 0 && JUNK_EXTENSIONS.has(last.slice(dot + 1).toLowerCase());
}

/** The answer to a junk request (security headers are added by the caller). */
export function junkNotFound(): Response {
  return new Response("Not found", {
    status: 404,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

/**
 * Security headers of every Worker response (src/server.ts) and the CSP
 * report endpoint. Static files get theirs from public/_headers. See
 * docs/部署指南.md「安全响应头」.
 *
 * Content-Security-Policy: the full policy is sent as
 * `Content-Security-Policy-Report-Only` for now (violations are reported to
 * /api/csp-report and written to the Workers logs); a small policy that
 * can't break anything (no framing, no <base>, no plugins) is enforced.
 * Inline scripts carry a per-page nonce (TanStack's hydration and streaming
 * scripts, the theme script, the early install-prompt catcher — they differ
 * per page or per request, so hashes wouldn't do). JSON-LD blocks are data,
 * not scripts, and need none.
 *
 * Framing: no page may be shown in another site's iframe (X-Frame-Options
 * DENY, `frame-ancestors 'none'`) — except the widgets made for that,
 * /embed/… (lib/embed.ts): no X-Frame-Options, `frame-ancestors *`, and
 * `X-Robots-Tag: noindex`.
 */
import { isEmbedPath } from "@/lib/embed";

/** Hosts the pages load scripts / frames / beacons from. */
const GA = ["https://www.googletagmanager.com"];
const GA_BEACONS = [
  "https://www.google-analytics.com",
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
  "https://www.googletagmanager.com",
  // GA4 also sends some hits (with Google signals / consent mode) to
  // google.com/g/collect — seen on the live site.
  "https://www.google.com",
];
const TURNSTILE = "https://challenges.cloudflare.com";

export const CSP_REPORT_PATH = "/api/csp-report";
/** Reporting API group name (`report-to`). */
const REPORT_GROUP = "csp";

/** A fresh nonce: 128 random bits, base64. */
export function newNonce() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return btoa(String.fromCharCode(...bytes));
}

/**
 * The full policy for a page. `origin` is the page's own (for WebSockets:
 * `wss://` on https, `ws://` on http — older Safari doesn't count them as
 * 'self').
 */
export function contentSecurityPolicy({
  nonce,
  origin,
  framed = false,
}: {
  nonce: string;
  origin: string;
  /** An /embed/… page: any site may frame it. */
  framed?: boolean;
}) {
  const ws = origin.replace(/^http/, "ws");
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", `'nonce-${nonce}'`, ...GA, TURNSTILE],
    // React and the doodle components set style attributes, sonner and
    // three.js add <style>: inline styles stay allowed.
    "style-src": ["'self'", "'unsafe-inline'"],
    // Pictures: own files, canvases (blob:/data:), Google / GitHub avatars
    // and GA's pixel — any https image.
    "img-src": ["'self'", "data:", "blob:", "https:"],
    "font-src": ["'self'", "data:"],
    "connect-src": ["'self'", ws, ...GA_BEACONS, TURNSTILE],
    "media-src": ["'self'", "blob:", "data:"],
    "worker-src": ["'self'", "blob:"],
    "frame-src": [TURNSTILE],
    "manifest-src": ["'self'"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": [framed ? "*" : "'none'"],
    "report-uri": [CSP_REPORT_PATH],
    "report-to": [REPORT_GROUP],
  };
  return Object.entries(directives)
    .map(([name, values]) => `${name} ${values.join(" ")}`)
    .join("; ");
}

/** Enforced already: can't break the site, stops clickjacking and <base> tricks. */
export const ENFORCED_CSP =
  "frame-ancestors 'none'; base-uri 'self'; object-src 'none'";
/** The same for /embed/… pages: any site may show them in an iframe. */
export const EMBED_ENFORCED_CSP =
  "frame-ancestors *; base-uri 'self'; object-src 'none'";

/** Features the site never uses, switched off for it and anything it embeds. */
export const PERMISSIONS_POLICY = [
  "camera=()",
  "microphone=()",
  "geolocation=()",
  "payment=()",
  "usb=()",
  "serial=()",
  "hid=()",
  "bluetooth=()",
  "midi=()",
  "magnetometer=()",
  "gyroscope=()",
  "accelerometer=()",
  "display-capture=()",
  "browsing-topics=()",
  "fullscreen=(self)",
].join(", ");

/**
 * Headers for every response (pages, API, media, rooms). `framed`: an
 * /embed/… page (no X-Frame-Options; its CSP says who may frame it).
 */
export function baseSecurityHeaders(
  https: boolean,
  framed = false
): Record<string, string> {
  return {
    ...(https
      ? { "Strict-Transport-Security": "max-age=31536000; includeSubDomains" }
      : {}),
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    ...(framed ? {} : { "X-Frame-Options": "DENY" }),
    "Permissions-Policy": PERMISSIONS_POLICY,
  };
}

/**
 * Add the security headers to a response. HTML pages also get the CSP
 * (`nonce`: the one their inline scripts carry). WebSocket upgrades (101)
 * and responses with immutable headers are passed through untouched.
 */
export function withSecurityHeaders(
  response: Response,
  url: URL,
  nonce?: string
): Response {
  if (
    response.status === 101 ||
    (response as { webSocket?: unknown }).webSocket
  )
    return response;
  const headers = new Headers(response.headers);
  const html = headers.get("content-type")?.includes("text/html");
  // Only HTML pages under /embed/ (not redirects, files or the API).
  const framed = !!html && !!nonce && isEmbedPath(url.pathname);
  for (const [name, value] of Object.entries(
    baseSecurityHeaders(url.protocol === "https:", framed)
  ))
    if (!headers.has(name)) headers.set(name, value);
  if (framed) {
    headers.delete("X-Frame-Options");
    headers.set("X-Robots-Tag", "noindex");
  }
  if (html && nonce) {
    headers.set(
      "Content-Security-Policy",
      framed ? EMBED_ENFORCED_CSP : ENFORCED_CSP
    );
    headers.set(
      "Content-Security-Policy-Report-Only",
      contentSecurityPolicy({ nonce, origin: url.origin, framed })
    );
    headers.set("Reporting-Endpoints", `${REPORT_GROUP}="${CSP_REPORT_PATH}"`);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

/** One violation, from either report format, trimmed for the logs. */
function summarize(report: Record<string, unknown>) {
  const body = (report["csp-report"] ?? report.body ?? report) as Record<
    string,
    unknown
  >;
  const pick = (...keys: string[]) => {
    for (const key of keys) {
      const value = body[key];
      if (typeof value === "string" || typeof value === "number")
        return String(value).slice(0, 300);
    }
    return undefined;
  };
  return {
    directive: pick(
      "effectiveDirective",
      "effective-directive",
      "violated-directive"
    ),
    blocked: pick("blockedURL", "blocked-uri"),
    page: pick("documentURL", "document-uri"),
    source: pick("sourceFile", "source-file"),
    line: pick("lineNumber", "line-number"),
    sample: pick("sample", "script-sample"),
    disposition: pick("disposition"),
  };
}

/**
 * POST /api/csp-report: CSP violation reports (`report-uri` sends
 * application/csp-report, `report-to` application/reports+json, a list).
 * Written to the Workers logs as `[csp] …`; at most 8 KB per request,
 * 20 requests per IP per minute (RL_CSP), 10 reports per request.
 */
export async function handleCspReport(
  request: Request,
  env: Env
): Promise<Response | null> {
  if (new URL(request.url).pathname !== CSP_REPORT_PATH) return null;
  if (request.method !== "POST")
    return new Response(null, { status: 405, headers: { Allow: "POST" } });
  const limiter = (env as unknown as Record<string, RateLimiter | undefined>)
    .RL_CSP;
  const ip = request.headers.get("cf-connecting-ip") ?? "local";
  if (
    limiter &&
    !(
      await limiter.limit({ key: `csp:${ip}` }).catch(() => ({ success: true }))
    ).success
  )
    return new Response(null, { status: 429 });
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > 8192) return new Response(null, { status: 413 });
  const text = (await request.text()).slice(0, 8192);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  const reports = (Array.isArray(parsed) ? parsed : [parsed])
    .filter((r): r is Record<string, unknown> => !!r && typeof r === "object")
    .filter((r) => !("type" in r) || r.type === "csp-violation")
    .slice(0, 10);
  for (const report of reports) console.warn("[csp]", summarize(report));
  return new Response(null, { status: 204 });
}

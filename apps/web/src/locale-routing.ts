/**
 * Locale routing for the Worker: English is the default language and has no
 * prefix, Chinese lives under /zh (docs/多语言开发.md §1). Runs in the Worker
 * entry (src/server.ts) before the router, so `vite dev`, `vite preview` and
 * production behave the same (Intlayer's own proxy is a Vite / Nitro
 * middleware, and there is no Nitro on Cloudflare Workers — see
 * intlayer.config.ts `routing.enableProxy`).
 *
 * - `/zh/...`              → Chinese, served as is; the INTLAYER_LOCALE
 *                            cookie becomes zh (when it isn't already).
 * - `/en/...`              → 301 to `/...` (English has no prefix any more;
 *                            links shared before keep working) and the cookie
 *                            becomes en.
 * - `/...` (no prefix)     → the cookie's language (the visitor picked one in
 *                            the header switcher or followed a /zh or /en
 *                            link), else the browser's Accept-Language:
 *                            Chinese → 302 to `/zh/...`, everything else
 *                            (crawlers too) → English, served as is.
 *
 * The query string is kept on every redirect (`/r/CODE?watch=1`).
 *
 * Widgets for other sites' iframes (`/embed/...`, `/zh/embed/...`; lib/embed.ts)
 * are served in the language of their address: the site that embeds one
 * picked it. No redirect by cookie or browser language, no cookie set.
 *
 * Not localized (never redirected): non-GET/HEAD requests, WebSocket
 * upgrades, /api (oRPC, auth, rooms), /panel (admin, Chinese only), /media,
 * TanStack internals (/_serverFn…), /dev-sw, and files (a last segment with
 * an extension: /sitemap.xml, /llms.txt, /sw.js…). Static files of public/
 * and the build are answered by Cloudflare's asset layer before the Worker.
 */
import { isVariant } from "@papergenerals/game";
import { isEmbedPath } from "@/lib/embed";
import { isJaSupportedPath, SEO_PAGES } from "@/lib/seo-pages";
import {
  browserLocale,
  cookieLocale,
  LOCALE_COOKIE,
  type SiteLocale,
} from "@papergenerals/common/locale";

const UNLOCALIZED = /^\/(?:api|panel|media|dev-sw|_[^/]*)(?:\/|$)/;
const FILE = /\/[^/]*\.[a-z0-9]{1,12}$/i;
/** The language prefix of a path: `/zh`, `/zh/...`, `/ja`, `/ja/...`, `/en`, `/en/...`. */
const PREFIX = /^\/(zh|ja|en)(?=\/|$)/;

/** Public pages (sitemap), for the lowercase redirect below. */
const PUBLIC_PATHS = new Set(SEO_PAGES.map((p) => p.path));

/** One year, like the cookie the header switcher writes (intlayer.config.ts). */
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60;

export type LocaleRouting =
  | { kind: "response"; response: Response }
  | { kind: "next"; request: Request; headers: Headers };

export const localeCookie = (locale: SiteLocale) =>
  `${LOCALE_COOKIE}=${locale}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax`;

function redirect(location: string, status: 301 | 302, cookie?: SiteLocale) {
  // Only ever to a path of this site (never `//host…`, an open redirect).
  if (!location.startsWith("/") || location.startsWith("//"))
    location = `/${location.replace(/^\/+/, "")}`;
  const headers = new Headers({
    location,
    // The answer depends on the cookie and the browser's language (302), or
    // sets the cookie (301): don't let a cache keep it.
    "cache-control": "private, no-cache",
    vary: "Cookie, Accept-Language",
  });
  if (cookie) headers.append("set-cookie", localeCookie(cookie));
  return new Response(null, { status, headers });
}

/** A plain 404 (no page rendering). */
const notFound = () =>
  new Response("Not found", {
    status: 404,
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "cache-control": "no-store",
    },
  });

export function routeLocale(request: Request): LocaleRouting {
  const url = new URL(request.url);
  const path = url.pathname;
  // Doubled slashes (`//evil.com/x/`, `/en//evil.com/x`): no address of ours
  // has them, and a redirect built from one (here or in the router) could
  // start with `//` and send the browser to another site. Never passed on:
  // a plain 404 (see notFound below).
  if (path.includes("//")) return { kind: "response", response: notFound() };
  const page =
    (request.method === "GET" || request.method === "HEAD") &&
    !UNLOCALIZED.test(path) &&
    !FILE.test(path) &&
    request.headers.get("upgrade")?.toLowerCase() !== "websocket";
  if (!page) return { kind: "next", request, headers: new Headers() };

  // One address per page: `/learn/` → `/learn`, `/zh/` → `/zh` (301, for
  // good; TanStack's own answer would be 307). Here, before the router.
  const bare = path.length > 1 ? path.replace(/\/+$/, "") || "/" : path;

  // One address per page: `/Rules/Chess`, `/ZH/learn`, `/JA/about` → lowercase (301).
  // Only public pages (sitemap): other paths may mean something in capitals
  // (room codes `/r/7K3P`) and are left to the router.
  if (/[A-Z]/.test(bare)) {
    const lower = bare.toLowerCase();
    const rest = lower.replace(/^\/(?:zh|ja|en)(?=\/|$)/, "") || "/";
    if (PUBLIC_PATHS.has(rest))
      return {
        kind: "response",
        response: redirect(lower + url.search, 301),
      };
  }

  const saved = cookieLocale(request.headers.get("cookie"));
  const prefix = PREFIX.exec(bare)?.[1] as SiteLocale | undefined;

  if (prefix === "en") {
    // Old English address: the same page without the prefix, for good.
    const rest = bare.slice(3) || "/";
    return {
      kind: "response",
      response: redirect(
        rest + url.search,
        301,
        saved === "en" || isEmbedPath(rest) ? undefined : "en"
      ),
    };
  }

  if (bare !== path)
    return {
      kind: "response",
      response: redirect(bare + url.search, 301),
    };

  // An embed: the language of the address, no cookie.
  if (isEmbedPath(bare))
    return { kind: "next", request, headers: new Headers() };

  if (prefix === "zh") {
    const headers = new Headers();
    if (saved !== "zh") headers.append("set-cookie", localeCookie("zh"));
    return { kind: "next", request, headers };
  }

  if (prefix === "ja") {
    const rest = bare.slice(3) || "/";
    // Untranslated SEO page under `/ja/...`: 302 back to English without
    // overwriting the visitor's `ja` cookie (so once translated it works
    // immediately and never creates a redirect loop).
    if (!isJaSupportedPath(rest)) {
      return {
        kind: "response",
        response: redirect(rest + url.search, 302),
      };
    }
    const headers = new Headers();
    if (saved !== "ja") headers.append("set-cookie", localeCookie("ja"));
    return { kind: "next", request, headers };
  }

  // No prefix: English unless this visitor wants Chinese or Japanese (and
  // for Japanese, only when this path has a Japanese version).
  const locale = saved ?? browserLocale(request.headers.get("accept-language"));
  if (locale === "zh")
    return {
      kind: "response",
      response: redirect(
        (path === "/" ? "/zh" : `/zh${path}`) + url.search,
        302
      ),
    };
  if (locale === "ja" && isJaSupportedPath(bare))
    return {
      kind: "response",
      response: redirect(
        (path === "/" ? "/ja" : `/ja${path}`) + url.search,
        302
      ),
    };
  return {
    kind: "next",
    request,
    headers: new Headers({ vary: "Cookie, Accept-Language" }),
  };
}

/**
 * `/learn/<not a game>` (and `/zh/learn/<…>`, `/ja/learn/<…>`): there is no
 * such lesson, so the answer is a 404 status. The page itself is a client-only
 * page (ssr: false), which the router can't answer with a status, so the Worker
 * sets it.
 */
export function withUnknownLessonStatus(response: Response, path: string) {
  const m = /^(?:\/(?:zh|ja))?\/learn\/([^/]+)$/.exec(path);
  if (!m || response.status !== 200) return response;
  let game = m[1];
  try {
    game = decodeURIComponent(game);
  } catch {
    // a malformed escape: not a game either
  }
  if (isVariant(game)) return response;
  return new Response(response.body, {
    status: 404,
    statusText: "Not Found",
    headers: response.headers,
  });
}

/** Adds the routing's outgoing headers (Set-Cookie, Vary) to a response. */
export function withLocaleHeaders(response: Response, headers: Headers) {
  if ([...headers.keys()].length === 0) return response;
  // A WebSocket upgrade response can't be re-wrapped (never localized anyway).
  if (response.status === 101) return response;
  const out = new Response(response.body, response);
  for (const [name, value] of headers) {
    if (name === "vary") {
      const have = out.headers.get("vary");
      out.headers.set("vary", have ? `${have}, ${value}` : value);
    } else out.headers.append(name, value);
  }
  return out;
}

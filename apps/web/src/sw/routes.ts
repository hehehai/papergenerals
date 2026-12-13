/**
 * Which caching strategy a request gets (pure: tested in
 * __tests__/routes.test.ts). The service worker (sw.ts) only carries it out.
 *
 *   page      navigations to site pages: network first (kept per build for
 *             offline use), the cached copy when offline, else offline.html
 *   precache  files of this build: from the precache, network if missing
 *   asset     other hashed files (/assets/…): cache first (immutable names)
 *   tutorial  教程配音 (/media/tutorial/…): cache first on first play, byte
 *             ranges answered from the cached file (audio elements ask for them)
 *   media     pictures of piece sets: workshop pictures
 *             (/media/custom/<sha256>.png) and AI pictures
 *             (/media/ai/<user>/<id>.<ext>): cache first (names never change;
 *             only GET — uploads are POSTs and never reach a cache)
 *   bypass    the browser goes to the network as if there were no SW:
 *             non-GET, other origins (Google Analytics / Tag Manager,
 *             Turnstile…), /api (incl. room sockets and polling),
 *             server functions, /panel, the /embed widgets, private
 *             workshop sources,
 *             the SW itself, crawler files (sitemap, robots, llms.txt),
 *             dev server internals
 */
import type { SwBuild } from "./build-info";

export type SwRoute =
  | { kind: "bypass" }
  | { kind: "page"; key: string }
  | { kind: "precache"; key: string }
  | { kind: "asset" }
  | { kind: "tutorial" }
  | { kind: "media" };

export interface RequestFacts {
  url: string;
  method: string;
  /** `Request.mode`: "navigate" for page loads. */
  mode: string;
}

/** Never through the caches (prefix match on the path). */
const NETWORK_ONLY = [
  "/api/",
  // The iframe widgets (lib/embed.ts): today's puzzle, never an old copy.
  "/embed/",
  "/zh/embed/",
  "/ja/embed/",
  "/_serverFn/",
  "/panel/",
  "/media/workshop-source/",
  "/cdn-cgi/",
  "/@",
  "/__",
  "/node_modules/",
  "/src/",
];
const NETWORK_ONLY_EXACT = new Set([
  "/panel",
  "/sw.js",
  "/sitemap.xml",
  "/robots.txt",
  "/llms.txt",
  "/llms-full.txt",
]);

const BYPASS: SwRoute = { kind: "bypass" };

function isNetworkOnly(path: string): boolean {
  return (
    NETWORK_ONLY_EXACT.has(path) || NETWORK_ONLY.some((p) => path.startsWith(p))
  );
}

/** The cache key of a page: origin + path, no search, no trailing slash. */
export function pageKey(url: URL): string {
  const path =
    url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : url.pathname;
  return url.origin + (path || "/");
}

/** Cache key of a public/ file: its revision in the query. */
export function staticKey(path: string, revision: string): string {
  return `${path}?__pg=${revision}`;
}

export function routeRequest(
  req: RequestFacts,
  origin: string,
  build: Pick<SwBuild, "statics">,
  precached: ReadonlySet<string>
): SwRoute {
  if (req.method !== "GET") return BYPASS;
  let url: URL;
  try {
    url = new URL(req.url);
  } catch {
    return BYPASS;
  }
  if (url.origin !== origin) return BYPASS;
  const path = url.pathname;
  if (isNetworkOnly(path)) return BYPASS;
  if (req.mode === "navigate") {
    // Files opened directly (/images/og.jpg, /manifest…) are not pages.
    if (/\.[a-z0-9]{2,12}$/i.test(path)) return BYPASS;
    return { kind: "page", key: pageKey(url) };
  }
  if (path.startsWith("/assets/"))
    return precached.has(path) ? { kind: "precache", key: path } : ASSET;
  if (path.startsWith("/media/tutorial/")) return TUTORIAL;
  if (
    /^\/media\/custom\/[a-f0-9]{64}\.png$/.test(path) ||
    /^\/media\/ai\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\.(?:png|jpe?g|webp)$/.test(
      path
    )
  )
    return MEDIA;
  const revision = build.statics[path];
  if (revision) return { kind: "precache", key: staticKey(path, revision) };
  return BYPASS;
}

const ASSET: SwRoute = { kind: "asset" };
const TUTORIAL: SwRoute = { kind: "tutorial" };
const MEDIA: SwRoute = { kind: "media" };

/**
 * Whether a page's HTML is kept for offline use: not rooms (they need the
 * network anyway; offline they get the offline page) nor one-time links
 * (email verification, password reset).
 */
export function keepPage(pathname: string): boolean {
  return !/\/r\/[^/]+$|\/(verify-email|reset-password)$/.test(pathname);
}

/** The pages kept for offline use in a language (`/zh` or `/ja` prefix). */
export function offlinePages(
  pages: string[],
  locale: "zh" | "en" | "ja"
): string[] {
  if (locale === "en") return pages;
  return pages.map((p) => (p === "/" ? `/${locale}` : `/${locale}${p}`));
}

/** Hashed keys we serve from the precache, including all languages. */
export function hashedKeys(build: SwBuild): string[] {
  return [
    ...build.precache,
    ...build.locale.zh,
    ...build.locale.en,
    ...build.locale.ja,
  ];
}

/** Every revision we can reuse, including pictures from earlier installs. */
export function precacheKeys(build: SwBuild): string[] {
  return [
    ...hashedKeys(build),
    ...Object.entries(build.statics).map(([p, r]) => staticKey(p, r)),
  ];
}

/** Only fetch the learning articles' illustrations when actually reading. */
export const isArticleImage = (path: string) =>
  path.startsWith("/images/content/");

/** Treat messages as untrusted: exact public paths, never queries or arbitrary URLs. */
export function articleImages(
  build: SwBuild,
  path: string,
  images: unknown
): string[] {
  if (!build.articles.includes(path) || !Array.isArray(images)) return [];
  return [
    ...new Set(
      images.filter(
        (p): p is string =>
          typeof p === "string" && isArticleImage(p) && !!build.statics[p]
      )
    ),
  ];
}

/** Shared files only; languages and article images come later. */
export function installKeys(build: SwBuild): { url: string; key: string }[] {
  return [
    ...build.precache.map((p) => ({ url: p, key: p })),
    ...Object.entries(build.statics)
      .filter(([p]) => !isArticleImage(p))
      .map(([p, r]) => ({
        url: p,
        key: staticKey(p, r),
      })),
  ];
}

/**
 * Cached entries (absolute URLs) that the build doesn't list: dropped from
 * the precache on activation (hashed ones move to the asset cache, so tabs
 * still running the old build find their lazy chunks).
 */
export function staleKeys(
  cachedUrls: string[],
  build: SwBuild,
  origin: string
): string[] {
  const wanted = new Set(precacheKeys(build).map((k) => origin + k));
  return cachedUrls.filter((u) => !wanted.has(u));
}

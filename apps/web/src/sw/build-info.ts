/**
 * What the build tells the service worker (apps/web/plugins/pwa.ts writes it
 * into sw.js as `self.__PG_BUILD__`). Shared by the SW, its build step and
 * the tests; no code that runs in pages.
 */
export interface SwBuild {
  /** Build id: a hash of everything precached (unchanged build → same sw.js). */
  id: string;
  /** Shown on the about page: `<git short hash> · <commit date>`. */
  version: string;
  /** Hashed files under /assets/ that every visitor gets (JS, CSS, fonts). */
  precache: string[];
  /** Hashed files only one language needs (its dictionaries, the CJK/JA fonts). */
  locale: Record<"zh" | "en" | "ja", string[]>;
  /** Files of public/ (fixed names) → content revision. */
  statics: Record<string, string>;
  /** Pages kept for offline use after the first visit (English paths: /zh is added for Chinese). */
  pages: string[];
  /** Public article paths by language; allowed, not fetched at install. */
  articles: string[];
}

/** Cache names. Pages are per build: their HTML points at that build's files. */
export const CACHE = {
  precache: "pg-precache-v1",
  /** Hashed files not (or no longer) precached: lazy extras, older builds. */
  assets: "pg-assets-v1",
  tutorial: "pg-tutorial-v1",
  media: "pg-media-v1",
  pagesPrefix: "pg-pages-",
} as const;

/**
 * The offline fallback page (both languages; the build writes offline.html,
 * which Cloudflare's static assets serve as /offline).
 */
export const OFFLINE_URL = "/offline";

/**
 * The public, indexable pages (both languages each): the one list behind
 * /sitemap.xml, /llms.txt and the SEO check (scripts/seo-check.mjs reads
 * this file directly, so it must not import anything).
 *
 * Adding a public page: add it here (and see docs/SEO.md). Changing what a
 * page says: bump its `lastmod` (search engines trust lastmod only while it
 * means "the content changed", so don't bump it for code-only changes).
 */
export interface SeoPage {
  /** Path without the language prefix (`/learn`, English); Chinese is `/zh` + path. */
  path: string;
  /** Last real change of the page's content (YYYY-MM-DD). */
  lastmod: string;
  changefreq: "daily" | "weekly" | "monthly" | "yearly";
  priority: number;
}

export const SEO_PAGES: SeoPage[] = [
  { path: "/", lastmod: "2026-11-04", changefreq: "weekly", priority: 1 },
  { path: "/ai", lastmod: "2026-11-04", changefreq: "monthly", priority: 0.9 },
  {
    path: "/learn",
    lastmod: "2026-10-20",
    changefreq: "monthly",
    priority: 0.9,
  },
  {
    path: "/learn/chess",
    lastmod: "2026-11-04",
    changefreq: "monthly",
    priority: 0.8,
  },
  {
    path: "/learn/xiangqi",
    lastmod: "2026-11-04",
    changefreq: "monthly",
    priority: 0.8,
  },
  {
    path: "/workshop",
    lastmod: "2026-11-04",
    changefreq: "monthly",
    priority: 0.8,
  },
  {
    path: "/faq",
    lastmod: "2026-11-04",
    changefreq: "monthly",
    priority: 0.7,
  },
  {
    path: "/about",
    lastmod: "2026-11-04",
    changefreq: "monthly",
    priority: 0.6,
  },
  {
    path: "/privacy",
    lastmod: "2026-11-04",
    changefreq: "yearly",
    priority: 0.3,
  },
  {
    path: "/terms",
    lastmod: "2026-11-04",
    changefreq: "yearly",
    priority: 0.3,
  },
];

/**
 * Pages that exist but must not be indexed (noindex + robots.txt
 * Disallow), by path prefix without the language. The SEO check makes sure
 * every route file is in one of the two lists.
 */
export const NOINDEX_PREFIXES = [
  "/r/",
  "/signin",
  "/signup",
  "/login",
  "/forget-password",
  "/reset-password",
  "/verify-email",
  "/feedback",
  "/account",
  "/prices",
  "/404",
  "/offline",
  "/dev",
];

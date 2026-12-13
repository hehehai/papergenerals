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
  /** Path without the language prefix (`/learn`, English); Chinese is `/zh` + path, Japanese `/ja` + path. */
  path: string;
  /** Last real change of the page's content (YYYY-MM-DD). */
  lastmod: string;
  changefreq: "daily" | "weekly" | "monthly" | "yearly";
  priority: number;
  /**
   * Whether the Japanese (`/ja`) version of this page is live and should be
   * exposed in sitemap.xml, hreflang, IndexNow and llms.txt. Pages without
   * `ja: true` stay EN/ZH only so untranslated English articles never appear
   * under `/ja/...` (avoids Google Duplicate issues).
   */
  ja?: boolean;
  /**
   * Content pages (rules, checkmates, famous games; docs/内容页开发.md): an
   * Article with breadcrumbs, a long text, diagrams, links to a lesson and
   * to /ai — the SEO check holds them to that. `published`: first day online.
   */
  article?: { published: string; plies?: number };
  /**
   * Collection pages (/printables): CollectionPage + ItemList of files
   * instead of an Article; the SEO check fetches every PDF linked and
   * every preview picture. `published`: first day online. `of`: what
   * the list holds — "files" (PDFs, /printables) or "games" (the famous
   * games' pages, /games: the check wants a link to every one).
   */
  collection?: { published: string; of: "files" | "games" };
}

export const SEO_PAGES: SeoPage[] = [
  {
    path: "/",
    lastmod: "2026-11-06",
    changefreq: "weekly",
    priority: 1,
    ja: true,
  },
  {
    path: "/ai",
    lastmod: "2026-11-13",
    changefreq: "monthly",
    priority: 0.9,
    ja: true,
  },
  {
    path: "/learn",
    lastmod: "2026-12-10",
    changefreq: "monthly",
    priority: 0.9,
    ja: true,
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
    path: "/learn/shogi",
    lastmod: "2026-12-10",
    changefreq: "monthly",
    priority: 0.8,
    ja: true,
  },
  {
    path: "/workshop",
    lastmod: "2026-11-04",
    changefreq: "monthly",
    priority: 0.8,
    ja: true,
  },
  {
    path: "/faq",
    lastmod: "2026-11-15",
    changefreq: "monthly",
    priority: 0.7,
    ja: true,
  },
  {
    path: "/about",
    lastmod: "2026-12-01",
    changefreq: "monthly",
    priority: 0.6,
    ja: true,
  },
  // 媒体素材 (docs/SEO.md §15): descriptions, logo, screenshots, how to link.
  {
    path: "/press",
    lastmod: "2026-11-12",
    changefreq: "monthly",
    priority: 0.4,
    ja: true,
  },
  // 开放的森林套装 (CC BY 4.0; docs/套装与贴纸开发.md): free SVG pieces.
  {
    path: "/pieces",
    lastmod: "2026-11-13",
    changefreq: "monthly",
    priority: 0.5,
    ja: true,
  },
  // Content pages (docs/内容页开发.md).
  {
    path: "/rules/xiangqi",
    lastmod: "2026-12-01",
    changefreq: "monthly",
    priority: 0.8,
    ja: true,
    article: { published: "2026-11-04" },
  },
  {
    path: "/rules/chess",
    lastmod: "2026-11-18",
    changefreq: "monthly",
    priority: 0.8,
    ja: true,
    article: { published: "2026-11-04" },
  },
  {
    path: "/checkmates/xiangqi",
    lastmod: "2026-11-23",
    changefreq: "monthly",
    priority: 0.7,
    ja: true,
    article: { published: "2026-11-04" },
  },
  {
    path: "/xiangqi-vs-chess",
    lastmod: "2026-11-18",
    changefreq: "monthly",
    priority: 0.7,
    ja: true,
    article: { published: "2026-11-04" },
  },
  {
    path: "/games",
    lastmod: "2026-12-01",
    changefreq: "monthly",
    priority: 0.7,
    ja: true,
    collection: { published: "2026-11-06", of: "games" },
  },
  {
    path: "/games/chess/opera-game",
    lastmod: "2026-11-17",
    changefreq: "yearly",
    priority: 0.6,
    // The move list on the page has this many plies.
    article: { published: "2026-11-04", plies: 33 },
  },
  {
    path: "/games/chess/game-of-the-century",
    lastmod: "2026-12-01",
    changefreq: "yearly",
    priority: 0.6,
    article: { published: "2026-11-06", plies: 82 },
  },
  {
    path: "/games/chess/immortal-game",
    lastmod: "2026-11-13",
    changefreq: "yearly",
    priority: 0.6,
    article: { published: "2026-11-06", plies: 45 },
  },
  {
    path: "/games/chess/legal-trap",
    lastmod: "2026-11-14",
    changefreq: "yearly",
    priority: 0.6,
    article: { published: "2026-11-06", plies: 13 },
  },
  {
    path: "/games/chess/reti-tartakower",
    lastmod: "2026-11-17",
    changefreq: "yearly",
    priority: 0.6,
    article: { published: "2026-11-06", plies: 21 },
  },
  {
    path: "/games/chess/lasker-thomas",
    lastmod: "2026-11-13",
    changefreq: "yearly",
    priority: 0.6,
    article: { published: "2026-11-06", plies: 35 },
  },
  {
    path: "/games/xiangqi/dong-xubin-vs-xu-yinchuan",
    lastmod: "2026-12-01",
    changefreq: "yearly",
    priority: 0.6,
    article: { published: "2026-11-06", plies: 62 },
  },
  {
    path: "/games/xiangqi/li-zhiping-vs-lu-qin",
    lastmod: "2026-12-01",
    changefreq: "yearly",
    priority: 0.6,
    article: { published: "2026-11-06", plies: 33 },
  },
  {
    path: "/games/xiangqi/juzhongmi-horse-sacrifice",
    lastmod: "2026-11-13",
    changefreq: "yearly",
    priority: 0.6,
    article: { published: "2026-11-06", plies: 25 },
  },
  // Second batch (2026-11): children, parents, printables, Lunar New Year.
  {
    path: "/xiangqi-for-kids",
    lastmod: "2026-12-11",
    changefreq: "monthly",
    priority: 0.8,
    ja: true,
    article: { published: "2026-11-06" },
  },
  {
    path: "/for-parents",
    lastmod: "2026-12-11",
    changefreq: "monthly",
    priority: 0.7,
    ja: true,
    article: { published: "2026-11-06" },
  },
  {
    path: "/printables",
    lastmod: "2026-12-11",
    changefreq: "monthly",
    priority: 0.7,
    ja: true,
    collection: { published: "2026-11-06", of: "files" },
  },
  {
    path: "/lunar-new-year",
    lastmod: "2026-12-11",
    changefreq: "yearly",
    priority: 0.6,
    ja: true,
    article: { published: "2026-11-06" },
  },
  // Third batch (2026-11, threads/33): chess checkmates and endgames.
  {
    path: "/checkmates/chess",
    lastmod: "2026-11-17",
    changefreq: "monthly",
    priority: 0.7,
    ja: true,
    article: { published: "2026-11-14" },
  },
  {
    path: "/checkmates/chess/scholars-mate",
    lastmod: "2026-11-15",
    changefreq: "monthly",
    priority: 0.7,
    article: { published: "2026-11-14" },
  },
  {
    path: "/endgames/chess/king-and-rook",
    lastmod: "2026-11-17",
    changefreq: "monthly",
    priority: 0.7,
    article: { published: "2026-11-14" },
  },
  // Third batch (2026-11, threads/34): chess tactics and openings.
  {
    path: "/tactics/chess",
    lastmod: "2026-12-01",
    changefreq: "monthly",
    priority: 0.7,
    ja: true,
    article: { published: "2026-11-14" },
  },
  {
    path: "/tactics/chess/fork",
    lastmod: "2026-11-17",
    changefreq: "monthly",
    priority: 0.6,
    article: { published: "2026-11-14" },
  },
  {
    path: "/openings/chess",
    lastmod: "2026-12-01",
    changefreq: "monthly",
    priority: 0.7,
    article: { published: "2026-11-14" },
  },
  // Third batch C (threads/35.md): piece values, glossary, chess for kids, cheat sheets.
  {
    path: "/chess-piece-values",
    lastmod: "2026-12-01",
    changefreq: "monthly",
    priority: 0.7,
    article: { published: "2026-11-14" },
  },
  {
    path: "/chess-terms",
    lastmod: "2026-11-17",
    changefreq: "monthly",
    priority: 0.7,
    article: { published: "2026-11-14" },
  },
  {
    path: "/chess-for-kids",
    lastmod: "2026-12-11",
    changefreq: "monthly",
    priority: 0.8,
    ja: true,
    article: { published: "2026-11-14" },
  },
  {
    // Landing page of the one-page cheat sheets (PDFs of /printables).
    path: "/printables/chess-cheat-sheet",
    lastmod: "2026-12-01",
    changefreq: "monthly",
    priority: 0.6,
    article: { published: "2026-11-14" },
  },
  // 第四批 A (threads/49.md): one chess rule per page.
  {
    path: "/rules/chess/castling",
    lastmod: "2026-12-01",
    changefreq: "monthly",
    priority: 0.6,
    article: { published: "2026-11-17" },
  },
  {
    path: "/rules/chess/en-passant",
    lastmod: "2026-12-01",
    changefreq: "monthly",
    priority: 0.6,
    article: { published: "2026-11-17" },
  },
  {
    path: "/rules/chess/promotion",
    lastmod: "2026-12-01",
    changefreq: "monthly",
    priority: 0.6,
    article: { published: "2026-11-17" },
  },
  {
    path: "/rules/chess/stalemate",
    lastmod: "2026-11-17",
    changefreq: "monthly",
    priority: 0.6,
    article: { published: "2026-11-17" },
  },
  // Fourth batch C (threads/51.md): xiangqi pieces, benefits of chess.
  {
    path: "/rules/xiangqi/pieces",
    lastmod: "2026-11-18",
    changefreq: "monthly",
    priority: 0.7,
    article: { published: "2026-11-17" },
  },
  {
    path: "/benefits-of-chess",
    lastmod: "2026-12-11",
    changefreq: "monthly",
    priority: 0.7,
    ja: true,
    article: { published: "2026-11-17" },
  },
  // History of xiangqi (threads/58.md).
  {
    path: "/history-of-xiangqi",
    lastmod: "2026-12-01",
    changefreq: "monthly",
    priority: 0.7,
    ja: true,
    article: { published: "2026-11-18" },
  },
  // 每日一题 (docs/内容页开发.md §10): new puzzles every day.
  {
    path: "/puzzles",
    lastmod: "2026-11-12",
    changefreq: "daily",
    priority: 0.8,
    ja: true,
  },
  {
    path: "/privacy",
    lastmod: "2026-11-06",
    changefreq: "yearly",
    priority: 0.3,
    ja: true,
  },
  {
    path: "/terms",
    lastmod: "2026-11-06",
    changefreq: "yearly",
    priority: 0.3,
    ja: true,
  },
  // Fourth batch B (threads/50.md): pin, skewer, discovered attack, king and queen.
  {
    path: "/tactics/chess/pin",
    lastmod: "2026-12-01",
    changefreq: "monthly",
    priority: 0.6,
    article: { published: "2026-11-17" },
  },
  {
    path: "/tactics/chess/skewer",
    lastmod: "2026-11-17",
    changefreq: "monthly",
    priority: 0.6,
    article: { published: "2026-11-17" },
  },
  {
    path: "/tactics/chess/discovered-attack",
    lastmod: "2026-11-17",
    changefreq: "monthly",
    priority: 0.6,
    article: { published: "2026-11-17" },
  },
  {
    path: "/endgames/chess/king-and-queen",
    lastmod: "2026-11-17",
    changefreq: "monthly",
    priority: 0.7,
    article: { published: "2026-11-17" },
  },
  // History (threads/57.md): the history of chess.
  {
    path: "/history-of-chess",
    lastmod: "2026-12-13",
    changefreq: "monthly",
    priority: 0.7,
    ja: true,
    article: { published: "2026-11-18" },
  },
  // Fifth batch (threads/62.md): chess strategy for beginners.
  {
    path: "/chess-strategy-for-beginners",
    lastmod: "2026-11-23",
    changefreq: "monthly",
    priority: 0.7,
    article: { published: "2026-11-23" },
  },
  // 第五批 (threads/63.md): the Italian Game.
  {
    path: "/openings/chess/italian-game",
    lastmod: "2026-11-23",
    changefreq: "monthly",
    priority: 0.7,
    article: { published: "2026-11-23" },
  },
  // 第五批 (threads/64.md): xiangqi openings.
  {
    path: "/openings/xiangqi",
    lastmod: "2026-11-23",
    changefreq: "monthly",
    priority: 0.7,
    article: { published: "2026-11-23" },
  },
  // Players & events (threads/72.md, updated threads/122.md): World Chess Championship 2026.
  {
    path: "/players/world-chess-championship-2026",
    lastmod: "2026-12-13",
    changefreq: "monthly",
    priority: 0.8,
    article: { published: "2026-12-01" },
  },
  // Players (threads/73.md, updated threads/122.md): chess prodigies & youngest grandmasters.
  {
    path: "/players/chess-prodigies",
    lastmod: "2026-12-13",
    changefreq: "monthly",
    priority: 0.7,
    article: { published: "2026-12-01" },
  },
  // Players (threads/74.md): xiangqi legendary masters.
  {
    path: "/players/xiangqi-masters",
    lastmod: "2026-12-01",
    changefreq: "monthly",
    priority: 0.7,
    article: { published: "2026-12-01" },
  },
  // Players (threads/91.md): Judit Polgár & legendary female chess players.
  {
    path: "/players/judit-polgar",
    lastmod: "2026-12-07",
    changefreq: "monthly",
    priority: 0.7,
    article: { published: "2026-12-07" },
  },
  // Players (threads/92.md): Paul Morphy & modern opening principles.
  {
    path: "/players/paul-morphy",
    lastmod: "2026-12-07",
    changefreq: "monthly",
    priority: 0.7,
    article: { published: "2026-12-07" },
  },
  // Players (threads/93.md): Mikhail Tal, Magician from Riga & sacrifices.
  {
    path: "/players/mikhail-tal",
    lastmod: "2026-12-07",
    changefreq: "monthly",
    priority: 0.7,
    article: { published: "2026-12-07" },
  },
  // Shogi Phase 2 core guides (trilingual: EN / ZH / JA).
  {
    path: "/rules/shogi",
    lastmod: "2026-12-10",
    changefreq: "monthly",
    priority: 0.8,
    ja: true,
    article: { published: "2026-12-10" },
  },
  {
    path: "/shogi-vs-chess",
    lastmod: "2026-12-10",
    changefreq: "monthly",
    priority: 0.8,
    ja: true,
    article: { published: "2026-12-10" },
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
  // Widgets for other sites' iframes (lib/embed.ts): noindex, frameable.
  "/embed/",
];

const JA_UNSUPPORTED_SEO_PATHS = new Set(
  SEO_PAGES.filter((p) => !p.ja).map((p) => p.path)
);

/**
 * Languages this public page is live in. Every SEO page has `en` and `zh`;
 * `ja` is included only when `page.ja` is true.
 */
export function pageLocales(page: SeoPage): ("en" | "zh" | "ja")[] {
  return page.ja ? ["en", "zh", "ja"] : ["en", "zh"];
}

/**
 * Whether a path without locale prefix (e.g. `/about`, `/r/ABCD`, `/rules/chess`)
 * has a Japanese version. Untranslated SEO pages return `false` so
 * `locale-routing.ts` serves English without redirecting into a loop and
 * redirects direct `/ja/<untranslated>` hits back to English (302).
 */
export function isJaSupportedPath(barePath: string): boolean {
  const normalized =
    barePath.length > 1 ? barePath.replace(/\/+$/, "") || "/" : barePath;
  return !JA_UNSUPPORTED_SEO_PATHS.has(normalized);
}

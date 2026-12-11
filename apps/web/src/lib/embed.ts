/**
 * Pages other sites may show in an iframe (docs/SEO.md「可嵌入的每日一题」):
 * today's puzzle at /embed/puzzle (English) and /zh/embed/puzzle.
 *
 * They differ from every other page in a few places:
 * - security headers (server/security-headers.ts): any site may frame them
 *   (no X-Frame-Options, CSP `frame-ancestors *`); all other pages stay
 *   unframeable;
 * - locale routing (locale-routing.ts): served in the language of the
 *   address as is — no redirect by browser language, no language cookie;
 * - the root layout (routes/__root.tsx): no analytics, no account, no
 *   install prompt, no toasts;
 * - search: noindex (meta and X-Robots-Tag), Disallowed in robots.txt.
 */
/** Only the pages that are widgets (not every address under /embed/, like a 404). */
export const EMBED_PATH = /^(?:\/(?:zh|ja))?\/embed\/puzzle$/;

export const isEmbedPath = (path: string) => EMBED_PATH.test(path);

/** The puzzle widget's variants (`?variant=`; chess by default). */
import { site } from "@papergenerals/common";

export type EmbedVariant = "chess" | "xiangqi";

export const embedVariant = (v: unknown): EmbedVariant =>
  v === "xiangqi" ? "xiangqi" : "chess";

/** Suggested iframe size (CSS px) of the widget, per variant. */
export const EMBED_SIZE: Record<
  EmbedVariant,
  { width: number; height: number }
> = {
  chess: { width: 400, height: 640 },
  xiangqi: { width: 400, height: 700 },
};

/** The brand, the only words of the credit link (never keywords). */
const BRAND = {
  en: site.name,
  zh: site.nameZh,
  ja: site.nameJa,
} as const;

/**
 * The iframe code people copy (from /puzzles and /press): the iframe, then a
 * plain-text credit line whose link says only the brand («Daily puzzle by
 * Paper Generals»), to /puzzles. `credit` is the words before the link.
 */
export function embedCode(
  variant: EmbedVariant,
  locale: "en" | "zh" | "ja",
  title: string,
  credit: string,
  origin = "https://papergenerals.com"
): string {
  const { width, height } = EMBED_SIZE[variant];
  const prefix = locale === "en" ? "" : `/${locale}`;
  const path = `${prefix}/embed/puzzle?variant=${variant}`;
  const gap = locale === "zh" ? "" : " ";
  return `<iframe src="${origin}${path}" width="${width}" height="${height}" title="${title}" loading="lazy" style="border:0;max-width:100%"></iframe>
<p>${credit}${gap}<a href="${origin}${prefix}/puzzles">${BRAND[locale]}</a></p>`;
}

/**
 * The site's two languages and how a visitor's language is picked when the
 * address doesn't say (docs/多语言开发.md §1). Shared by the Worker's locale
 * routing (apps/web src/locale-routing.ts) and the account emails
 * (packages/auth locale.ts), so both read a browser the same way.
 *
 * English is the default: it has no prefix (`/learn`), Chinese lives under
 * `/zh/...`.
 */
export type SiteLocale = "en" | "zh";

export const DEFAULT_SITE_LOCALE: SiteLocale = "en";

/** Cookie with the language the visitor picked (Intlayer's name). */
export const LOCALE_COOKIE = "INTLAYER_LOCALE";

export const isSiteLocale = (value: unknown): value is SiteLocale =>
  value === "en" || value === "zh";

/** The language stored in the `INTLAYER_LOCALE` cookie, if any. */
export function cookieLocale(
  cookieHeader: string | null | undefined
): SiteLocale | null {
  const value = new RegExp(`(?:^|;\\s*)${LOCALE_COOKIE}=([^;]*)`).exec(
    cookieHeader ?? ""
  )?.[1];
  return isSiteLocale(value?.trim()) ? (value!.trim() as SiteLocale) : null;
}

/**
 * The browser's language from `Accept-Language`: Chinese when Chinese (any
 * `zh`, `zh-CN`, `zh-TW`, `zh-Hant`…) is wanted more than English, English
 * otherwise — also when the header names neither or is missing (crawlers).
 * `q` weights are honoured; on a tie the earlier entry wins.
 */
export function browserLocale(
  acceptLanguage: string | null | undefined
): SiteLocale {
  const wanted = (acceptLanguage ?? "")
    .split(",")
    .map((part, index) => {
      const [tag = "", ...params] = part.trim().toLowerCase().split(";");
      const q = params
        .map((p) => /^\s*q\s*=\s*([\d.]+)\s*$/.exec(p)?.[1])
        .find((v) => v !== undefined);
      const weight = q === undefined ? 1 : Number(q);
      return {
        lang: tag.trim().split("-")[0] ?? "",
        q: Number.isFinite(weight) ? weight : 0,
        index,
      };
    })
    .filter((e) => e.q > 0 && (e.lang === "zh" || e.lang === "en"))
    .sort((a, b) => b.q - a.q || a.index - b.index);
  return wanted[0]?.lang === "zh" ? "zh" : "en";
}

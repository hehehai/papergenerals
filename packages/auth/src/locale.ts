/**
 * Language of the account emails: the page that triggered the request.
 *
 * 1. `x-pg-locale` header — the web app's auth client sends the page
 *    language with every Better Auth request (apps/web lib/auth-client.ts);
 * 2. the Referer's path (`/zh/...` → zh; old `/en/...` → en);
 * 3. the `INTLAYER_LOCALE` cookie (the language the visitor picked);
 * 4. `Accept-Language` (Chinese wanted more than English → zh);
 * otherwise English (the site's default language).
 */
import {
  browserLocale,
  cookieLocale,
  DEFAULT_SITE_LOCALE,
  isSiteLocale,
  type SiteLocale,
} from "@papergenerals/common/locale";

export type RequestLocale = SiteLocale;

export const LOCALE_HEADER = "x-pg-locale";

export function requestLocale(
  source: Request | Headers | { headers?: Headers | null } | null | undefined
): RequestLocale {
  const headers =
    source instanceof Headers
      ? source
      : source && "headers" in source
        ? (source.headers ?? null)
        : null;
  if (!headers) return DEFAULT_SITE_LOCALE;
  const explicit = headers.get(LOCALE_HEADER);
  if (isSiteLocale(explicit)) return explicit;
  const referer = headers.get("referer");
  if (referer) {
    try {
      const prefix = /^\/(zh|ja|en)(?:\/|$)/.exec(
        new URL(referer).pathname
      )?.[1];
      if (isSiteLocale(prefix)) return prefix;
    } catch {
      // not a URL
    }
  }
  return (
    cookieLocale(headers.get("cookie")) ??
    browserLocale(headers.get("accept-language"))
  );
}

/** A page path in the email's language (`/reset-password` → `/zh/reset-password`, `/ja/reset-password`). */
export const localizedPagePath = (path: string, locale: RequestLocale) =>
  locale === "en" ? path : `/${locale}${path}`;

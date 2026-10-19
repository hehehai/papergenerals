/**
 * Language of the account emails: the page that triggered the request.
 *
 * 1. `x-pg-locale` header — the web app's auth client sends the page
 *    language with every Better Auth request (apps/web lib/auth-client.ts);
 * 2. the Referer's path (`/en/...`);
 * 3. the `INTLAYER_LOCALE` cookie (the language the visitor picked);
 * 4. `Accept-Language` (English first → en);
 * otherwise Chinese.
 */
export type RequestLocale = "zh" | "en";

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
  if (!headers) return "zh";
  const explicit = headers.get(LOCALE_HEADER);
  if (explicit === "en" || explicit === "zh") return explicit;
  const referer = headers.get("referer");
  if (referer) {
    try {
      const path = new URL(referer).pathname;
      if (path === "/en" || path.startsWith("/en/")) return "en";
    } catch {
      // not a URL
    }
  }
  const cookie = /(?:^|;\s*)INTLAYER_LOCALE=(\w+)/.exec(
    headers.get("cookie") ?? ""
  )?.[1];
  if (cookie === "en" || cookie === "zh") return cookie;
  const accept = headers.get("accept-language")?.trim().toLowerCase() ?? "";
  return accept.startsWith("en") ? "en" : "zh";
}

/** A page path in the email's language (`/reset-password` → `/en/reset-password`). */
export const localizedPagePath = (path: string, locale: RequestLocale) =>
  locale === "en" ? `/en${path}` : path;

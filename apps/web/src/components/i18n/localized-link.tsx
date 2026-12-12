import { Link, type LinkComponentProps } from "@tanstack/react-router";
import { getPrefix } from "intlayer";
import { useLocale } from "react-intlayer";
import { isJaSupportedPath } from "@/lib/seo-pages";
import type { FileRouteTypes } from "@/routeTree.gen";

/** The optional locale segment every user route lives under. */
const LOCALE_ROUTE = "{-$locale}" as const;

type StripLocale<T extends string> = T extends
  | `/${typeof LOCALE_ROUTE}`
  | `/${typeof LOCALE_ROUTE}/`
  ? "/"
  : T extends `/${typeof LOCALE_ROUTE}/${infer Rest}`
    ? `/${Rest}`
    : never;

/**
 * Paths of the localized routes, written without the locale
 * (`"/"`, `"/about"`, `"/r/$code"`). `/panel` and `/api` are not in here:
 * they are Chinese-only and not under `{-$locale}`.
 */
export type LocalizedTo = StripLocale<FileRouteTypes["to"]>;

export type LocalizedLinkProps = Omit<
  LinkComponentProps,
  "to" | "params" | "search"
> & {
  to: LocalizedTo;
  /** Search params of the target page (`true` keeps the current ones). */
  search?: Record<string, unknown> | true;
  /** Route params other than the locale (e.g. `{ code }` for `/r/$code`). */
  params?: Record<string, string>;
  /** Link to this language instead of the current one (language switcher). */
  locale?: string;
};

/** Internal router path for a localized path: `/about` → `/{-$locale}/about`. */
export const toLocaleRoute = (to: LocalizedTo) =>
  (to === "/"
    ? `/${LOCALE_ROUTE}`
    : `/${LOCALE_ROUTE}${to}`) as LinkComponentProps["to"];

/**
 * Resolve the `{-$locale}` route param for a target path:
 * - Untranslated `/ja/...` pages fall back to English (no prefix → `undefined`)
 *   so client-side navigation never emits 302s or `""` params.
 * - Default-locale (`en`) prefix `""` is normalized to `undefined` so TanStack
 *   Router matches the optional `{-$locale}` segment instead of hitting 404.
 */
export function resolveLocalizedParam(
  to: LocalizedTo,
  desiredLocale: string,
  params?: Record<string, string>
): string | undefined {
  const resolved = params
    ? to.replace(/\$([A-Za-z0-9_]+)/g, (_, k: string) => params[k] ?? `$${k}`)
    : to;
  const effective =
    desiredLocale === "ja" && !isJaSupportedPath(resolved)
      ? "en"
      : desiredLocale;
  return getPrefix(effective).localePrefix || undefined;
}

/**
 * `<Link>` that keeps the current language: `/about` becomes `/zh/about` on
 * Chinese pages and stays `/about` on English ones. Use it (and
 * `useLocalizedNavigate`) for every link to a user page.
 */
export function LocalizedLink({
  to,
  params,
  search,
  locale: targetLocale,
  ...props
}: LocalizedLinkProps) {
  const { locale } = useLocale();
  const localeParam = resolveLocalizedParam(to, targetLocale ?? locale, params);
  return (
    <Link
      {...(props as Omit<LinkComponentProps, "to" | "params" | "search">)}
      params={{ ...params, locale: localeParam } as never}
      search={search as never}
      to={toLocaleRoute(to)}
    />
  );
}

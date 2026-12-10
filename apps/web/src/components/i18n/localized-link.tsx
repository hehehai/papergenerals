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
  const desired = targetLocale ?? locale;
  const resolved = params
    ? to.replace(/\$([A-Za-z0-9_]+)/g, (_, k: string) => params[k] ?? `$${k}`)
    : to;
  // Never emit internal links to untranslated `/ja/...` pages (avoids 302s).
  const effective =
    desired === "ja" && !isJaSupportedPath(resolved) ? "en" : desired;
  const { localePrefix } = getPrefix(effective);
  return (
    <Link
      {...(props as Omit<LinkComponentProps, "to" | "params" | "search">)}
      params={{ ...params, locale: localePrefix } as never}
      search={search as never}
      to={toLocaleRoute(to)}
    />
  );
}

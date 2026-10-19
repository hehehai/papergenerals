import { site } from "@papergenerals/common";
import { useParams } from "@tanstack/react-router";
import {
  defaultLocale,
  getLocalizedUrl,
  getPrefix,
  type Locale,
  locales,
} from "intlayer";
import { useCallback } from "react";
import { useLocale } from "react-intlayer";

export type AppLocale = "zh" | "en";

/** Narrow a route param / string to a supported locale (default: zh). */
export function toLocale(value: string | undefined | null): AppLocale {
  return (locales as string[]).includes(value ?? "")
    ? (value as AppLocale)
    : (defaultLocale as AppLocale);
}

/**
 * Locale of the current URL, readable anywhere (also outside
 * `{-$locale}`, e.g. /panel, where it is always zh).
 */
export function useUrlLocale(): AppLocale {
  const params = useParams({ strict: false }) as { locale?: string };
  return toLocale(params.locale);
}

/** Path in a language: `localizedPath("/about", "en")` → `/en/about`. */
export function localizedPath(path: string, locale: Locale | string) {
  return getLocalizedUrl(path, locale as Locale);
}

/**
 * Plain-string paths in the current language, for places that need a URL
 * rather than a `<Link>`: Better Auth `callbackURL`, `window.location`,
 * share links.
 */
export function useLocalizedPath() {
  const { locale } = useLocale();
  return useCallback((path: string) => localizedPath(path, locale), [locale]);
}

/** `locale` route param for a redirect / link to a given language. */
export function localeParam(locale: string | undefined) {
  return getPrefix(toLocale(locale)).localePrefix;
}

/** Absolute URL of a path in a language (canonical / hreflang / og:url). */
export function absoluteUrl(path: string, locale: Locale | string) {
  return `${site.url}${localizedPath(path, locale)}`;
}

/** `og:locale` value per language. */
export const OG_LOCALE: Record<AppLocale, string> = {
  zh: "zh_CN",
  en: "en_US",
};

/** `<html lang>` per language (more specific than the route prefix). */
export const HTML_LANG: Record<AppLocale, string> = {
  zh: "zh-CN",
  en: "en",
};

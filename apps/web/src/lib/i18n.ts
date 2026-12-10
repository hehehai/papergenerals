import { site } from "@papergenerals/common";
import { useParams, useRouterState } from "@tanstack/react-router";
import { defaultLocale, getLocalizedUrl, type Locale, locales } from "intlayer";
import { useCallback } from "react";
import { useLocale } from "react-intlayer";

export type AppLocale = "zh" | "en" | "ja";

/** Narrow a route param / string to a supported locale (default: en). */
export function toLocale(value: string | undefined | null): AppLocale {
  return (locales as string[]).includes(value ?? "")
    ? (value as AppLocale)
    : (defaultLocale as AppLocale);
}

/** The admin panel: outside `{-$locale}`, Chinese only. */
export const isAdminPath = (pathname: string) =>
  pathname === "/panel" || pathname.startsWith("/panel/");

/**
 * Locale of the current URL, readable anywhere: the `{-$locale}` param
 * (none = English, `/zh/...` = Chinese); /panel is always zh.
 */
export function useUrlLocale(): AppLocale {
  const params = useParams({ strict: false }) as { locale?: string };
  const admin = useRouterState({
    select: (s) => isAdminPath(s.location.pathname),
  });
  return admin ? "zh" : toLocale(params.locale);
}

/** Path in a language: `localizedPath("/about", "zh")` → `/zh/about`. */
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

/** Absolute URL of a path in a language (canonical / hreflang / og:url). */
export function absoluteUrl(path: string, locale: Locale | string) {
  return `${site.url}${localizedPath(path, locale)}`;
}

/** `og:locale` value per language. */
export const OG_LOCALE: Record<AppLocale, string> = {
  zh: "zh_CN",
  en: "en_US",
  ja: "ja_JP",
};

/** `<html lang>` per language (more specific than the route prefix). */
export const HTML_LANG: Record<AppLocale, string> = {
  zh: "zh-CN",
  en: "en",
  ja: "ja",
};

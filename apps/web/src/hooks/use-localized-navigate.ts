import { useNavigate } from "@tanstack/react-router";
import { getPrefix } from "intlayer";
import { useCallback } from "react";
import { useLocale } from "react-intlayer";
import {
  type LocalizedTo,
  toLocaleRoute,
} from "@/components/i18n/localized-link";

type NavigateOptions = Parameters<ReturnType<typeof useNavigate>>[0];

export type LocalizedNavigateOptions = Omit<
  NavigateOptions,
  "to" | "params" | "search"
> & {
  to: LocalizedTo;
  /** Route params other than the locale (e.g. `{ code }`). */
  params?: Record<string, string>;
  /** Search params of the target page (e.g. `{ mode: "password" }`). */
  search?: Record<string, unknown>;
};

/**
 * `navigate()` that keeps the current language (`/signin` → `/zh/signin` on
 * Chinese pages).
 */
export function useLocalizedNavigate() {
  const navigate = useNavigate();
  const { locale } = useLocale();
  return useCallback(
    ({ to, params, search, ...rest }: LocalizedNavigateOptions) =>
      navigate({
        ...(rest as Omit<NavigateOptions, "to" | "params" | "search">),
        ...(search && { search: search as never }),
        to: toLocaleRoute(to),
        params: {
          ...params,
          locale: getPrefix(locale).localePrefix || undefined,
        } as never,
      }),
    [navigate, locale]
  );
}

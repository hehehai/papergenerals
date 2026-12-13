import type { LocalizedTo } from "@/components/i18n/localized-link";
import { type AppLocale, toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf, type OgImage } from "@/lib/seo";

type PageContext = { params: { locale?: string } };

/**
 * Leave `loader` and `component` explicit in each file route: TanStack splits
 * them together. Intlayer also needs each getIntlayerAsync key as a literal
 * there, not a variable in a shared loader or a global dictionary registry.
 */
export function loadMeta(
  read: (locale: AppLocale) => Promise<Parameters<typeof metaOf>[0]>
) {
  return async ({ params }: PageContext) =>
    metaOf(await read(toLocale(params.locale)));
}

/** Only these synchronous options belong in the initial route tree. */
export function staticPage(
  url: LocalizedTo,
  {
    og = "learn",
    type = "article",
  }: { og?: OgImage; type?: "article" | "website" } = {}
) {
  return {
    staleTime: Number.POSITIVE_INFINITY,
    head: ({
      params,
      loaderData,
    }: PageContext & { loaderData?: ReturnType<typeof metaOf> }) =>
      createPageMeta({ locale: params.locale, ...loaderData, og, type, url }),
  };
}

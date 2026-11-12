import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { PressPage } from "@/components/features/press/press-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 媒体素材 (docs/SEO.md §15): descriptions, logo, screenshots, how to link. */
export const Route = createFileRoute("/{-$locale}/(app)/press")({
  component: PressPage,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("press-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "home",
      type: "website",
      url: "/press",
    }),
});

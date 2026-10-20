import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { FaqView } from "@/components/features/app/faq/faq-view";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 常见问题 (the FAQPage structured data is rendered with the page). */
export const Route = createFileRoute("/{-$locale}/(app)/faq")({
  component: FaqView,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("faq-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({ locale: params.locale, ...loaderData, url: "/faq" }),
});

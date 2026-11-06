import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { LunarNewYearPage } from "@/components/features/content/lunar-new-year-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 春节和孩子下象棋 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/lunar-new-year")({
  component: LunarNewYearPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("lunar-new-year-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/lunar-new-year",
    }),
});

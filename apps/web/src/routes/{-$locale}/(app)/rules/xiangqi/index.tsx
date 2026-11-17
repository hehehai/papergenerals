import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { RulesXiangqiPage } from "@/components/features/content/rules-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 中国象棋规则 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/rules/xiangqi/")({
  component: RulesXiangqiPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("rules-xiangqi-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/rules/xiangqi",
    }),
});

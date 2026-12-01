import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { XiangqiMastersPage } from "@/components/features/content/xiangqi-masters-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 中国象棋传奇大师 (content page, docs/内容页开发.md; threads/74.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/players/xiangqi-masters"
)({
  component: XiangqiMastersPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("xiangqi-masters-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/players/xiangqi-masters",
    }),
});

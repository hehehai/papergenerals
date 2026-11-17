import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { XiangqiPiecesPage } from "@/components/features/content/xiangqi-pieces-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 象棋棋子 (content page, docs/内容页开发.md; threads/51.md). */
export const Route = createFileRoute("/{-$locale}/(app)/rules/xiangqi/pieces")({
  component: XiangqiPiecesPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("xiangqi-pieces-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/rules/xiangqi/pieces",
    }),
});

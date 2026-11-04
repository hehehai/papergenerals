import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { XiangqiVsChessPage } from "@/components/features/content/vs-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 象棋和国际象棋的区别 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/xiangqi-vs-chess")({
  component: XiangqiVsChessPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("xiangqi-vs-chess-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/xiangqi-vs-chess",
    }),
});

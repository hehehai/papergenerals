import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ShogiVsChessPage } from "@/components/features/content/shogi-vs-chess-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 世界三大象棋对比：日本将棋 vs 国际象棋 vs 中国象棋 (trilingual content page). */
export const Route = createFileRoute("/{-$locale}/(app)/shogi-vs-chess")({
  component: ShogiVsChessPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("shogi-vs-chess-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/shogi-vs-chess",
    }),
});

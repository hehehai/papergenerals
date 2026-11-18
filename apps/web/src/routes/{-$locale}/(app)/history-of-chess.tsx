import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { HistoryChessPage } from "@/components/features/content/history-chess-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 国际象棋的历史 (content page, docs/内容页开发.md; threads/57.md). */
export const Route = createFileRoute("/{-$locale}/(app)/history-of-chess")({
  component: HistoryChessPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("history-chess-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/history-of-chess",
    }),
});

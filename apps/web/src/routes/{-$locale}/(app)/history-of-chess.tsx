import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { HistoryChessPage } from "@/components/features/content/history-chess-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 国际象棋的历史 (content page, docs/内容页开发.md; threads/57.md). */
export const Route = createFileRoute("/{-$locale}/(app)/history-of-chess")({
  component: HistoryChessPage,
  loader: loadMeta((locale) => getIntlayerAsync("history-chess-page", locale)),
  ...staticPage("/history-of-chess"),
});

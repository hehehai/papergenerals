import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { HistoryXiangqiPage } from "@/components/features/content/history-xiangqi-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 中国象棋的历史 (content page, docs/内容页开发.md; threads/58.md). */
export const Route = createFileRoute("/{-$locale}/(app)/history-of-xiangqi")({
  component: HistoryXiangqiPage,
  loader: loadMeta((locale) =>
    getIntlayerAsync("history-xiangqi-page", locale)
  ),
  ...staticPage("/history-of-xiangqi"),
});

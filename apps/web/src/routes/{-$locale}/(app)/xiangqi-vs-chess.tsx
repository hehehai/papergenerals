import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { XiangqiVsChessPage } from "@/components/features/content/vs-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 象棋和国际象棋的区别 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/xiangqi-vs-chess")({
  component: XiangqiVsChessPage,
  loader: loadMeta((locale) =>
    getIntlayerAsync("xiangqi-vs-chess-page", locale)
  ),
  ...staticPage("/xiangqi-vs-chess"),
});

import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ShogiVsChessPage } from "@/components/features/content/shogi-vs-chess-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 世界三大象棋对比：日本将棋 vs 国际象棋 vs 中国象棋 (trilingual content page). */
export const Route = createFileRoute("/{-$locale}/(app)/shogi-vs-chess")({
  component: ShogiVsChessPage,
  loader: loadMeta((locale) => getIntlayerAsync("shogi-vs-chess-page", locale)),
  ...staticPage("/shogi-vs-chess"),
});

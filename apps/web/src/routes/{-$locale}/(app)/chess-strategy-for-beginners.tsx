import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ChessStrategyPage } from "@/components/features/content/chess-strategy-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 国际象棋怎么赢——新手策略 (content page, docs/内容页开发.md; threads/62.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/chess-strategy-for-beginners"
)({
  component: ChessStrategyPage,
  loader: loadMeta((locale) => getIntlayerAsync("chess-strategy-page", locale)),
  ...staticPage("/chess-strategy-for-beginners"),
});

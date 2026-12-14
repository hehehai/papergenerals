import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { CheckmatesChessPage } from "@/components/features/content/checkmates-chess-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 国际象棋基本杀法 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/checkmates/chess/")({
  component: CheckmatesChessPage,
  loader: loadMeta((locale) =>
    getIntlayerAsync("checkmates-chess-page", locale)
  ),
  ...staticPage("/checkmates/chess"),
});

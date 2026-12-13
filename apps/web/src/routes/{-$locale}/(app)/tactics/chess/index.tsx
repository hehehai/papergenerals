import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { TacticsChessPage } from "@/components/features/content/tactics-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 国际象棋战术入门 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/tactics/chess/")({
  component: TacticsChessPage,
  loader: loadMeta((locale) => getIntlayerAsync("tactics-chess-page", locale)),
  ...staticPage("/tactics/chess"),
});

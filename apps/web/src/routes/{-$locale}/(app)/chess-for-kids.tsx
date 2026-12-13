import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ChessForKidsPage } from "@/components/features/content/chess-for-kids-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 少儿国际象棋入门 (content page, docs/内容页开发.md; threads/35.md). */
export const Route = createFileRoute("/{-$locale}/(app)/chess-for-kids")({
  component: ChessForKidsPage,
  loader: loadMeta((locale) => getIntlayerAsync("chess-for-kids-page", locale)),
  ...staticPage("/chess-for-kids"),
});

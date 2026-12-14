import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { OpeningsChessPage } from "@/components/features/content/openings-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 国际象棋开局入门 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/openings/chess/")({
  component: OpeningsChessPage,
  loader: loadMeta((locale) => getIntlayerAsync("openings-chess-page", locale)),
  ...staticPage("/openings/chess"),
});

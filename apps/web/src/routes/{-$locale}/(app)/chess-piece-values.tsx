import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { PieceValuesPage } from "@/components/features/content/piece-values-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 棋子价值 (content page, docs/内容页开发.md; threads/35.md). */
export const Route = createFileRoute("/{-$locale}/(app)/chess-piece-values")({
  component: PieceValuesPage,
  loader: loadMeta((locale) => getIntlayerAsync("piece-values-page", locale)),
  ...staticPage("/chess-piece-values"),
});

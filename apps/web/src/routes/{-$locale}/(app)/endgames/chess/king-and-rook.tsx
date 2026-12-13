import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { KingAndRookPage } from "@/components/features/content/king-and-rook-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 车王杀单王 / King and rook checkmate (content page, docs/内容页开发.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/endgames/chess/king-and-rook"
)({
  component: KingAndRookPage,
  loader: loadMeta((locale) => getIntlayerAsync("king-and-rook-page", locale)),
  ...staticPage("/endgames/chess/king-and-rook"),
});

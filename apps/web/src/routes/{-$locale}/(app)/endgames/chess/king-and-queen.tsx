import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { KingAndQueenPage } from "@/components/features/content/king-and-queen-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 王后杀单王 / King and queen checkmate (content page, docs/内容页开发.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/endgames/chess/king-and-queen"
)({
  component: KingAndQueenPage,
  loader: loadMeta((locale) => getIntlayerAsync("king-and-queen-page", locale)),
  ...staticPage("/endgames/chess/king-and-queen"),
});

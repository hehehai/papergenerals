import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ChessProdigiesPage } from "@/components/features/content/chess-prodigies-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 国际象棋神童与最年轻特级大师 (content page, docs/内容页开发.md; threads/73.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/players/chess-prodigies"
)({
  component: ChessProdigiesPage,
  loader: loadMeta((locale) =>
    getIntlayerAsync("chess-prodigies-page", locale)
  ),
  ...staticPage("/players/chess-prodigies"),
});

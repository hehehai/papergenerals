import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { OPERA_GAME } from "@/content/games/chess/opera-game";
import { loadMeta, staticPage } from "@/content/static-page";

/** 名局：歌剧院对局 (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/chess/opera-game"
)({
  component: Page,
  loader: loadMeta((locale) =>
    getIntlayerAsync("game-opera-game-page", locale)
  ),
  ...staticPage("/games/chess/opera-game"),
});

function Page() {
  return (
    <FamousGamePage c={useIntlayer("game-opera-game-page")} game={OPERA_GAME} />
  );
}

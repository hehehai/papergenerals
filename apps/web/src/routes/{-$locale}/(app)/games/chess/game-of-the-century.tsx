import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { GAME_OF_THE_CENTURY } from "@/content/games/chess/game-of-the-century";
import { loadMeta, staticPage } from "@/content/static-page";

/** 名局：世纪之局 (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/chess/game-of-the-century"
)({
  component: Page,
  loader: loadMeta((locale) =>
    getIntlayerAsync("game-game-of-the-century-page", locale)
  ),
  ...staticPage("/games/chess/game-of-the-century"),
});

function Page() {
  return (
    <FamousGamePage
      c={useIntlayer("game-game-of-the-century-page")}
      game={GAME_OF_THE_CENTURY}
    />
  );
}

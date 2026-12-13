import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { IMMORTAL_GAME } from "@/content/games/chess/immortal-game";
import { loadMeta, staticPage } from "@/content/static-page";

/** 名局：不朽之局 (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/chess/immortal-game"
)({
  component: Page,
  loader: loadMeta((locale) =>
    getIntlayerAsync("game-immortal-game-page", locale)
  ),
  ...staticPage("/games/chess/immortal-game"),
});

function Page() {
  return (
    <FamousGamePage
      c={useIntlayer("game-immortal-game-page")}
      game={IMMORTAL_GAME}
    />
  );
}

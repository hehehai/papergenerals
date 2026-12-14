import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { RETI_TARTAKOWER } from "@/content/games/chess/reti-tartakower";
import { loadMeta, staticPage } from "@/content/static-page";

/** 名局：雷蒂对塔塔科维（1910） (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/chess/reti-tartakower"
)({
  component: Page,
  loader: loadMeta((locale) =>
    getIntlayerAsync("game-reti-tartakower-page", locale)
  ),
  ...staticPage("/games/chess/reti-tartakower"),
});

function Page() {
  return (
    <FamousGamePage
      c={useIntlayer("game-reti-tartakower-page")}
      game={RETI_TARTAKOWER}
    />
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { LASKER_THOMAS } from "@/content/games/chess/lasker-thomas";
import { loadMeta, staticPage } from "@/content/static-page";

/** 名局：爱德华·拉斯克对汤姆斯（1912） (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/chess/lasker-thomas"
)({
  component: Page,
  loader: loadMeta((locale) =>
    getIntlayerAsync("game-lasker-thomas-page", locale)
  ),
  ...staticPage("/games/chess/lasker-thomas"),
});

function Page() {
  return (
    <FamousGamePage
      c={useIntlayer("game-lasker-thomas-page")}
      game={LASKER_THOMAS}
    />
  );
}

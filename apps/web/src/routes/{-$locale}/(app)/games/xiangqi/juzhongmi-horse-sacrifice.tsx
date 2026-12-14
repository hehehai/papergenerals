import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { JUZHONGMI_HORSE_SACRIFICE } from "@/content/games/xiangqi/juzhongmi-horse-sacrifice";
import { loadMeta, staticPage } from "@/content/static-page";

/** 名局：《橘中秘》弃马局 (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/xiangqi/juzhongmi-horse-sacrifice"
)({
  component: Page,
  loader: loadMeta((locale) =>
    getIntlayerAsync("game-juzhongmi-horse-sacrifice-page", locale)
  ),
  ...staticPage("/games/xiangqi/juzhongmi-horse-sacrifice"),
});

function Page() {
  return (
    <FamousGamePage
      c={useIntlayer("game-juzhongmi-horse-sacrifice-page")}
      game={JUZHONGMI_HORSE_SACRIFICE}
    />
  );
}

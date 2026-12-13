import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { LI_ZHIPING_VS_LU_QIN } from "@/content/games/xiangqi/li-zhiping-vs-lu-qin";
import { loadMeta, staticPage } from "@/content/static-page";

/** 名局：李智屏 先胜 吕钦 (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/xiangqi/li-zhiping-vs-lu-qin"
)({
  component: Page,
  loader: loadMeta((locale) =>
    getIntlayerAsync("game-li-zhiping-vs-lu-qin-page", locale)
  ),
  ...staticPage("/games/xiangqi/li-zhiping-vs-lu-qin"),
});

function Page() {
  return (
    <FamousGamePage
      c={useIntlayer("game-li-zhiping-vs-lu-qin-page")}
      game={LI_ZHIPING_VS_LU_QIN}
    />
  );
}

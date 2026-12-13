import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { DONG_XUBIN_VS_XU_YINCHUAN } from "@/content/games/xiangqi/dong-xubin-vs-xu-yinchuan";
import { loadMeta, staticPage } from "@/content/static-page";

/** 名局：董旭彬 先负 许银川 (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/xiangqi/dong-xubin-vs-xu-yinchuan"
)({
  component: Page,
  loader: loadMeta((locale) =>
    getIntlayerAsync("game-dong-xubin-vs-xu-yinchuan-page", locale)
  ),
  ...staticPage("/games/xiangqi/dong-xubin-vs-xu-yinchuan"),
});

function Page() {
  return (
    <FamousGamePage
      c={useIntlayer("game-dong-xubin-vs-xu-yinchuan-page")}
      game={DONG_XUBIN_VS_XU_YINCHUAN}
    />
  );
}

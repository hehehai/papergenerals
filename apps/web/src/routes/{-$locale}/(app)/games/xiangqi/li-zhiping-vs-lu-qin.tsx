import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { LI_ZHIPING_VS_LU_QIN } from "@/content/games/xiangqi/li-zhiping-vs-lu-qin";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 名局：李智屏 先胜 吕钦 (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/xiangqi/li-zhiping-vs-lu-qin"
)({
  component: Page,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync(
        "game-li-zhiping-vs-lu-qin-page",
        toLocale(params.locale)
      )
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/games/xiangqi/li-zhiping-vs-lu-qin",
    }),
});

function Page() {
  return (
    <FamousGamePage
      c={useIntlayer("game-li-zhiping-vs-lu-qin-page")}
      game={LI_ZHIPING_VS_LU_QIN}
    />
  );
}

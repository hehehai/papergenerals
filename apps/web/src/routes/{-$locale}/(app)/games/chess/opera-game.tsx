import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { OPERA_GAME } from "@/content/games/chess/opera-game";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 名局：歌剧院对局 (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/chess/opera-game"
)({
  component: Page,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("game-opera-game-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/games/chess/opera-game",
    }),
});

function Page() {
  return (
    <FamousGamePage c={useIntlayer("game-opera-game-page")} game={OPERA_GAME} />
  );
}

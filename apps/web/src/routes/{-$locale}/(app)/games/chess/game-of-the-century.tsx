import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { GAME_OF_THE_CENTURY } from "@/content/games/chess/game-of-the-century";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 名局：世纪之局 (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/chess/game-of-the-century"
)({
  component: Page,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync(
        "game-game-of-the-century-page",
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
      url: "/games/chess/game-of-the-century",
    }),
});

function Page() {
  return (
    <FamousGamePage
      c={useIntlayer("game-game-of-the-century-page")}
      game={GAME_OF_THE_CENTURY}
    />
  );
}

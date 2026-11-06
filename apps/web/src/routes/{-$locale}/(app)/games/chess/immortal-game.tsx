import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { IMMORTAL_GAME } from "@/content/games/chess/immortal-game";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 名局：不朽之局 (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/chess/immortal-game"
)({
  component: Page,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("game-immortal-game-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/games/chess/immortal-game",
    }),
});

function Page() {
  return (
    <FamousGamePage
      c={useIntlayer("game-immortal-game-page")}
      game={IMMORTAL_GAME}
    />
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { RETI_TARTAKOWER } from "@/content/games/chess/reti-tartakower";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 名局：雷蒂对塔塔科维（1910） (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/chess/reti-tartakower"
)({
  component: Page,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync(
        "game-reti-tartakower-page",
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
      url: "/games/chess/reti-tartakower",
    }),
});

function Page() {
  return (
    <FamousGamePage
      c={useIntlayer("game-reti-tartakower-page")}
      game={RETI_TARTAKOWER}
    />
  );
}

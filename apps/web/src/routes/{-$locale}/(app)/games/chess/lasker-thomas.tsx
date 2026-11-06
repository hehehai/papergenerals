import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { LASKER_THOMAS } from "@/content/games/chess/lasker-thomas";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 名局：爱德华·拉斯克对汤姆斯（1912） (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/chess/lasker-thomas"
)({
  component: Page,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("game-lasker-thomas-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/games/chess/lasker-thomas",
    }),
});

function Page() {
  return (
    <FamousGamePage
      c={useIntlayer("game-lasker-thomas-page")}
      game={LASKER_THOMAS}
    />
  );
}

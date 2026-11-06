import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { JUZHONGMI_HORSE_SACRIFICE } from "@/content/games/xiangqi/juzhongmi-horse-sacrifice";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 名局：《橘中秘》弃马局 (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/xiangqi/juzhongmi-horse-sacrifice"
)({
  component: Page,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync(
        "game-juzhongmi-horse-sacrifice-page",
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
      url: "/games/xiangqi/juzhongmi-horse-sacrifice",
    }),
});

function Page() {
  return (
    <FamousGamePage
      c={useIntlayer("game-juzhongmi-horse-sacrifice-page")}
      game={JUZHONGMI_HORSE_SACRIFICE}
    />
  );
}

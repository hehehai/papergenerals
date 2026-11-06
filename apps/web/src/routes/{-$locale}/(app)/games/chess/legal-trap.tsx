import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { FamousGamePage } from "@/components/features/content/game-page";
import { LEGAL_TRAP } from "@/content/games/chess/legal-trap";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 名局：勒加尔陷阱 (content page, docs/内容页开发.md §6). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/games/chess/legal-trap"
)({
  component: Page,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("game-legal-trap-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/games/chess/legal-trap",
    }),
});

function Page() {
  return (
    <FamousGamePage c={useIntlayer("game-legal-trap-page")} game={LEGAL_TRAP} />
  );
}

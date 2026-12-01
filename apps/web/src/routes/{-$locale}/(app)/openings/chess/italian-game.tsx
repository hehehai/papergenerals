import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ItalianGamePage } from "@/components/features/content/italian-game-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 意大利开局 (content page, docs/内容页开发.md; project threads/63.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/openings/chess/italian-game"
)({
  component: ItalianGamePage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("italian-game-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/openings/chess/italian-game",
    }),
});

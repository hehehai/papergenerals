import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { PieceValuesPage } from "@/components/features/content/piece-values-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 棋子价值 (content page, docs/内容页开发.md; threads/35.md). */
export const Route = createFileRoute("/{-$locale}/(app)/chess-piece-values")({
  component: PieceValuesPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("piece-values-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/chess-piece-values",
    }),
});

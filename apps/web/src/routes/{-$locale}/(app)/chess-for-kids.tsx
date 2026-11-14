import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ChessForKidsPage } from "@/components/features/content/chess-for-kids-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 少儿国际象棋入门 (content page, docs/内容页开发.md; threads/35.md). */
export const Route = createFileRoute("/{-$locale}/(app)/chess-for-kids")({
  component: ChessForKidsPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("chess-for-kids-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/chess-for-kids",
    }),
});

import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { OpeningsChessPage } from "@/components/features/content/openings-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 国际象棋开局入门 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/openings/chess/")({
  component: OpeningsChessPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("openings-chess-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/openings/chess",
    }),
});

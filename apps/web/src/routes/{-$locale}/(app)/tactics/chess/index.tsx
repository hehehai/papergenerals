import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { TacticsChessPage } from "@/components/features/content/tactics-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 国际象棋战术入门 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/tactics/chess/")({
  component: TacticsChessPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("tactics-chess-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/tactics/chess",
    }),
});

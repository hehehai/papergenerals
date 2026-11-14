import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { CheckmatesChessPage } from "@/components/features/content/checkmates-chess-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 国际象棋基本杀法 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/checkmates/chess/")({
  component: CheckmatesChessPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("checkmates-chess-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/checkmates/chess",
    }),
});

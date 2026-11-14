import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { KingAndRookPage } from "@/components/features/content/king-and-rook-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 车王杀单王 / King and rook checkmate (content page, docs/内容页开发.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/endgames/chess/king-and-rook"
)({
  component: KingAndRookPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("king-and-rook-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/endgames/chess/king-and-rook",
    }),
});

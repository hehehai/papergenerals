import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { KingAndQueenPage } from "@/components/features/content/king-and-queen-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 王后杀单王 / King and queen checkmate (content page, docs/内容页开发.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/endgames/chess/king-and-queen"
)({
  component: KingAndQueenPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("king-and-queen-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/endgames/chess/king-and-queen",
    }),
});

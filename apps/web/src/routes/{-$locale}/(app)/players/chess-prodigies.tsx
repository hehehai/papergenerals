import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ChessProdigiesPage } from "@/components/features/content/chess-prodigies-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 国际象棋神童与最年轻特级大师 (content page, docs/内容页开发.md; threads/73.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/players/chess-prodigies"
)({
  component: ChessProdigiesPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("chess-prodigies-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/players/chess-prodigies",
    }),
});

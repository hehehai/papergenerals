import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ChessStrategyPage } from "@/components/features/content/chess-strategy-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 国际象棋怎么赢——新手策略 (content page, docs/内容页开发.md; threads/62.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/chess-strategy-for-beginners"
)({
  component: ChessStrategyPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("chess-strategy-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/chess-strategy-for-beginners",
    }),
});

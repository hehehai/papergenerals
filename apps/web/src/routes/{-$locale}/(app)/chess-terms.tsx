import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ChessTermsPage } from "@/components/features/content/chess-terms-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 国际象棋术语中英对照 (content page, docs/内容页开发.md; threads/35.md). */
export const Route = createFileRoute("/{-$locale}/(app)/chess-terms")({
  component: ChessTermsPage,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("chess-terms-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/chess-terms",
    }),
});

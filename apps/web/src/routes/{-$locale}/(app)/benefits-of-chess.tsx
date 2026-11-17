import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { BenefitsOfChessPage } from "@/components/features/content/benefits-of-chess-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 下棋对孩子的好处 (content page, docs/内容页开发.md; threads/51.md). */
export const Route = createFileRoute("/{-$locale}/(app)/benefits-of-chess")({
  component: BenefitsOfChessPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("benefits-of-chess-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/benefits-of-chess",
    }),
});

import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { EnPassantPage } from "@/components/features/content/rule-topic-pages";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 吃过路兵 (规则小题, content page, docs/内容页开发.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/rules/chess/en-passant"
)({
  component: EnPassantPage,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("en-passant-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/rules/chess/en-passant",
    }),
});

import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { RulesShogiPage } from "@/components/features/content/rules-shogi-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 日本将棋规则 (trilingual content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/rules/shogi/")({
  component: RulesShogiPage,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("rules-shogi-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/rules/shogi",
    }),
});

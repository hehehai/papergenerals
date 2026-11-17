import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { PromotionPage } from "@/components/features/content/rule-topic-pages";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 兵的升变 (规则小题, content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/rules/chess/promotion")(
  {
    component: PromotionPage,
    loader: async ({ params }) =>
      metaOf(await getIntlayerAsync("promotion-page", toLocale(params.locale))),
    staleTime: Number.POSITIVE_INFINITY,
    head: ({ params, loaderData }) =>
      createPageMeta({
        locale: params.locale,
        ...loaderData,
        og: "learn",
        type: "article",
        url: "/rules/chess/promotion",
      }),
  }
);

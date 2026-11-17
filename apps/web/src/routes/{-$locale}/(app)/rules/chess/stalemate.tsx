import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { StalematePage } from "@/components/features/content/rule-topic-pages";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 逼和 (规则小题, content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/rules/chess/stalemate")(
  {
    component: StalematePage,
    loader: async ({ params }) =>
      metaOf(await getIntlayerAsync("stalemate-page", toLocale(params.locale))),
    staleTime: Number.POSITIVE_INFINITY,
    head: ({ params, loaderData }) =>
      createPageMeta({
        locale: params.locale,
        ...loaderData,
        og: "learn",
        type: "article",
        url: "/rules/chess/stalemate",
      }),
  }
);

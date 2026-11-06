import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { XiangqiForKidsPage } from "@/components/features/content/xiangqi-for-kids-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 少儿象棋入门 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/xiangqi-for-kids")({
  component: XiangqiForKidsPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("xiangqi-for-kids-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/xiangqi-for-kids",
    }),
});

import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { OpeningsXiangqiPage } from "@/components/features/content/openings-xiangqi-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 象棋开局入门 (content page, docs/内容页开发.md; project threads/64.md). */
export const Route = createFileRoute("/{-$locale}/(app)/openings/xiangqi")({
  component: OpeningsXiangqiPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("openings-xiangqi-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/openings/xiangqi",
    }),
});

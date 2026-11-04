import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { CheckmatesXiangqiPage } from "@/components/features/content/checkmates-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 象棋基本杀法 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/checkmates/xiangqi")({
  component: CheckmatesXiangqiPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("checkmates-xiangqi-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/checkmates/xiangqi",
    }),
});

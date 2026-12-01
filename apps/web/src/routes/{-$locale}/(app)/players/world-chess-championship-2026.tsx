import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { Wcc2026Page } from "@/components/features/content/wcc-2026-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 2026 国际象棋世界冠军赛 (content page, docs/内容页开发.md; threads/72.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/players/world-chess-championship-2026"
)({
  component: Wcc2026Page,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("wcc-2026-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/players/world-chess-championship-2026",
    }),
});

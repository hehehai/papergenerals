import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { CheatSheetPage } from "@/components/features/printables/cheat-sheet-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 一页纸速查表 (docs/内容页开发.md §9; threads/35.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/printables/chess-cheat-sheet"
)({
  component: CheatSheetPage,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("cheat-sheet-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/printables/chess-cheat-sheet",
    }),
});

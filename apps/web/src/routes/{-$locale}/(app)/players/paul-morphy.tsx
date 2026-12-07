import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { PaulMorphyPage } from "@/components/features/content/paul-morphy-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 保罗·莫菲：现代国际象棋开局法则之父 (content page, docs/内容页开发.md; threads/92.md). */
export const Route = createFileRoute("/{-$locale}/(app)/players/paul-morphy")({
  component: PaulMorphyPage,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("paul-morphy-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/players/paul-morphy",
    }),
});

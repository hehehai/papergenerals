import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { MikhailTalPage } from "@/components/features/content/mikhail-tal-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 米哈伊尔·塔尔：「里加魔术师」与弃子攻杀艺术 (content page, docs/内容页开发.md; threads/93.md). */
export const Route = createFileRoute("/{-$locale}/(app)/players/mikhail-tal")({
  component: MikhailTalPage,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("mikhail-tal-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/players/mikhail-tal",
    }),
});

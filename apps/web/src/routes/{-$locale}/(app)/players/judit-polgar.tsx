import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { JuditPolgarPage } from "@/components/features/content/judit-polgar-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 朱迪特·波尔加与传奇女子国际象棋手 (content page, docs/内容页开发.md; threads/91.md). */
export const Route = createFileRoute("/{-$locale}/(app)/players/judit-polgar")({
  component: JuditPolgarPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("judit-polgar-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/players/judit-polgar",
    }),
});

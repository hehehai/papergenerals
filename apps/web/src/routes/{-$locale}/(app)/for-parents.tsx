import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ForParentsPage } from "@/components/features/content/for-parents-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 家长指南 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/for-parents")({
  component: ForParentsPage,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("for-parents-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/for-parents",
    }),
});

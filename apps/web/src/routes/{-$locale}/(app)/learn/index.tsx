import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { LearnChooser } from "@/components/features/learn/learn-chooser";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 学下棋: pick a game (新手教程). */
export const Route = createFileRoute("/{-$locale}/(app)/learn/")({
  component: LearnChooser,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("learn-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      url: "/learn",
    }),
});

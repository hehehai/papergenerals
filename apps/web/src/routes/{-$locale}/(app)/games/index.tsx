import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { GamesPage } from "@/components/features/content/games-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 名局总览 (docs/内容页开发.md §6). */
export const Route = createFileRoute("/{-$locale}/(app)/games/")({
  component: GamesPage,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("games-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "website",
      url: "/games",
    }),
});

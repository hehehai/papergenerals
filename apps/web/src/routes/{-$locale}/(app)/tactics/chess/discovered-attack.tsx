import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { TacticsDiscoveredPage } from "@/components/features/content/tactic-line-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 闪击 / Discovered attack (content page, docs/内容页开发.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/tactics/chess/discovered-attack"
)({
  component: TacticsDiscoveredPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("tactics-discovered-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/tactics/chess/discovered-attack",
    }),
});

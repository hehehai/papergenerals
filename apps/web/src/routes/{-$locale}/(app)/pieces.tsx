import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { PiecesPage } from "@/components/features/pieces/pieces-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 开放的森林套装 (CC BY 4.0): free SVG pieces, the license, how to credit. */
export const Route = createFileRoute("/{-$locale}/(app)/pieces")({
  component: PiecesPage,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("pieces-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "workshop",
      type: "website",
      url: "/pieces",
    }),
});

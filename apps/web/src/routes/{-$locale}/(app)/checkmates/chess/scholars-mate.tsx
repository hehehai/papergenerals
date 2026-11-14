import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ScholarsMatePage } from "@/components/features/content/scholars-mate-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 学者杀法 / Scholar's Mate (content page, docs/内容页开发.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/checkmates/chess/scholars-mate"
)({
  component: ScholarsMatePage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync(
        "checkmates-scholars-mate-page",
        toLocale(params.locale)
      )
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "article",
      url: "/checkmates/chess/scholars-mate",
    }),
});

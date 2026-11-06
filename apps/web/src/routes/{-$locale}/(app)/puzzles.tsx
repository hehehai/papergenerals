import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { PuzzlesPage } from "@/components/features/puzzles/puzzles-page";
import { getDailyPuzzles } from "@/functions/daily-puzzles";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/**
 * 每日一题 (docs/内容页开发.md §10): today's puzzles come from a server
 * function (the libraries stay on the server), picked by the UTC date.
 */
export const Route = createFileRoute("/{-$locale}/(app)/puzzles")({
  component: function PuzzlesRoute() {
    const { daily } = Route.useLoaderData();
    return <PuzzlesPage daily={daily} />;
  },
  loader: async ({ params }) => {
    const [meta, daily] = await Promise.all([
      getIntlayerAsync("puzzles-page", toLocale(params.locale)).then(metaOf),
      getDailyPuzzles({ data: {} }),
    ]);
    return { ...meta, daily };
  },
  // A new day, a new puzzle: don't keep the loader's data for long.
  staleTime: 60_000,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      title: loaderData?.title,
      description: loaderData?.description,
      ogAlt: loaderData?.ogAlt,
      og: "learn",
      type: "website",
      url: "/puzzles",
    }),
});

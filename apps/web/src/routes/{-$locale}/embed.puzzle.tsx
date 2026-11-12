import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { PuzzleEmbed } from "@/components/features/puzzles/puzzle-embed";
import { getDailyPuzzles } from "@/functions/daily-puzzles";
import { embedVariant } from "@/lib/embed";
import { toLocale } from "@/lib/i18n";
import { createPageMeta } from "@/lib/seo";

/**
 * 每日一题 widget for other sites' iframes (lib/embed.ts, docs/SEO.md):
 * /embed/puzzle?variant=chess|xiangqi (English), /zh/embed/puzzle (Chinese).
 * Outside the (app) layout: no header, no footer. noindex; any site may
 * frame it (server/security-headers.ts).
 */
export const Route = createFileRoute("/{-$locale}/embed/puzzle")({
  // (an address without ?variant= is served as is: chess, no redirect)
  validateSearch: (
    search: Record<string, unknown>
  ): { variant?: "chess" | "xiangqi" } =>
    search.variant === "chess" || search.variant === "xiangqi"
      ? { variant: search.variant }
      : {},
  loaderDeps: ({ search }) => ({ variant: embedVariant(search.variant) }),
  component: function EmbedPuzzleRoute() {
    const { puzzle, day } = Route.useLoaderData();
    return <PuzzleEmbed day={day} puzzle={puzzle} />;
  },
  loader: async ({ params, deps }) => {
    const [dict, daily] = await Promise.all([
      getIntlayerAsync("puzzle-embed", toLocale(params.locale)),
      getDailyPuzzles({ data: {} }),
    ]);
    return {
      title: dict.meta.title,
      day: daily.day,
      puzzle: daily[deps.variant],
    };
  },
  // A new day, a new puzzle: don't keep the loader's data for long.
  staleTime: 60_000,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      title: loaderData?.title,
      noIndex: true,
      // (the credit link to /puzzles is a normal, followed link)
      follow: true,
    }),
});

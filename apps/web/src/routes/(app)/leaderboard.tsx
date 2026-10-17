import { createFileRoute } from "@tanstack/react-router";
import { LeaderboardView } from "@/components/features/game/leaderboard-view";
import { createPageMeta } from "@/lib/seo";

const leaderboardMeta = createPageMeta({
  title: "排行榜",
  url: "/leaderboard",
});

export const Route = createFileRoute("/(app)/leaderboard")({
  component: LeaderboardView,
  head: () => ({ meta: leaderboardMeta.meta, links: leaderboardMeta.links }),
});

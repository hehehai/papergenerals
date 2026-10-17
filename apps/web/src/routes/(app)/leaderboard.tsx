import { createFileRoute } from "@tanstack/react-router";
import { createPageMeta } from "@/lib/seo";

const leaderboardMeta = createPageMeta({
  title: "排行榜",
  url: "/leaderboard",
});

// Placeholder — replaced by the rating leaderboard.
export const Route = createFileRoute("/(app)/leaderboard")({
  component: LeaderboardComponent,
  head: () => ({ meta: leaderboardMeta.meta, links: leaderboardMeta.links }),
});

function LeaderboardComponent() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-24 text-center">
      <h1 className="font-medium text-3xl tracking-tight">排行榜</h1>
      <p className="mt-3 text-muted-foreground">敬请期待 · Coming soon</p>
    </div>
  );
}

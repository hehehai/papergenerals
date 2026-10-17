import { createFileRoute } from "@tanstack/react-router";
import { AiGameView } from "@/components/features/game/ai-game-view";

export const Route = createFileRoute("/ai")({
  head: () => ({
    meta: [
      { title: "人机对战 · 纸上谈兵" },
      {
        name: "description",
        content: "和纸上的小电脑杀一盘象棋：四档难度，随时悔棋、要提示。",
      },
      { property: "og:title", content: "人机对战 · 纸上谈兵" },
    ],
  }),
  ssr: false,
  component: AiGameView,
});

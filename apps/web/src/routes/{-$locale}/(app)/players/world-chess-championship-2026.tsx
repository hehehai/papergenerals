import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { Wcc2026Page } from "@/components/features/content/wcc-2026-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 2026 国际象棋世界冠军赛 (content page, docs/内容页开发.md; threads/72.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/players/world-chess-championship-2026"
)({
  component: Wcc2026Page,
  loader: loadMeta((locale) => getIntlayerAsync("wcc-2026-page", locale)),
  ...staticPage("/players/world-chess-championship-2026"),
});

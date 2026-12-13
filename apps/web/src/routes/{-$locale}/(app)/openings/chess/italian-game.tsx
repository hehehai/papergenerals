import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ItalianGamePage } from "@/components/features/content/italian-game-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 意大利开局 (content page, docs/内容页开发.md; project threads/63.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/openings/chess/italian-game"
)({
  component: ItalianGamePage,
  loader: loadMeta((locale) => getIntlayerAsync("italian-game-page", locale)),
  ...staticPage("/openings/chess/italian-game"),
});

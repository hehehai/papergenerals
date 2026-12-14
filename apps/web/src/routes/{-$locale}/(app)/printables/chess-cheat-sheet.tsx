import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { CheatSheetPage } from "@/components/features/printables/cheat-sheet-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 一页纸速查表 (docs/内容页开发.md §9; threads/35.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/printables/chess-cheat-sheet"
)({
  component: CheatSheetPage,
  loader: loadMeta((locale) => getIntlayerAsync("cheat-sheet-page", locale)),
  ...staticPage("/printables/chess-cheat-sheet"),
});

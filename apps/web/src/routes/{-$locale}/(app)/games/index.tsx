import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { GamesPage } from "@/components/features/content/games-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 名局总览 (docs/内容页开发.md §6). */
export const Route = createFileRoute("/{-$locale}/(app)/games/")({
  component: GamesPage,
  loader: loadMeta((locale) => getIntlayerAsync("games-page", locale)),
  ...staticPage("/games", { type: "website" }),
});

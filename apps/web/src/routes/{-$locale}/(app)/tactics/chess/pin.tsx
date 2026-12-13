import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { TacticsPinPage } from "@/components/features/content/tactic-line-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 牵制 / Pin (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/tactics/chess/pin")({
  component: TacticsPinPage,
  loader: loadMeta((locale) => getIntlayerAsync("tactics-pin-page", locale)),
  ...staticPage("/tactics/chess/pin"),
});

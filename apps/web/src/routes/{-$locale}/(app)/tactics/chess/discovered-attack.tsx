import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { TacticsDiscoveredPage } from "@/components/features/content/tactic-line-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 闪击 / Discovered attack (content page, docs/内容页开发.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/tactics/chess/discovered-attack"
)({
  component: TacticsDiscoveredPage,
  loader: loadMeta((locale) =>
    getIntlayerAsync("tactics-discovered-page", locale)
  ),
  ...staticPage("/tactics/chess/discovered-attack"),
});

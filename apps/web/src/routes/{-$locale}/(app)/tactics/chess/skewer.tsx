import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { TacticsSkewerPage } from "@/components/features/content/tactic-line-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 串击 / Skewer (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/tactics/chess/skewer")({
  component: TacticsSkewerPage,
  loader: loadMeta((locale) => getIntlayerAsync("tactics-skewer-page", locale)),
  ...staticPage("/tactics/chess/skewer"),
});

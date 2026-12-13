import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { RulesChessPage } from "@/components/features/content/rules-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 国际象棋规则 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/rules/chess/")({
  component: RulesChessPage,
  loader: loadMeta((locale) => getIntlayerAsync("rules-chess-page", locale)),
  ...staticPage("/rules/chess"),
});

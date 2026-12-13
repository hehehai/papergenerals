import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { RulesShogiPage } from "@/components/features/content/rules-shogi-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 日本将棋规则 (trilingual content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/rules/shogi/")({
  component: RulesShogiPage,
  loader: loadMeta((locale) => getIntlayerAsync("rules-shogi-page", locale)),
  ...staticPage("/rules/shogi"),
});

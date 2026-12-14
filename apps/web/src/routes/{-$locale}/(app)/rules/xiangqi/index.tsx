import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { RulesXiangqiPage } from "@/components/features/content/rules-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 中国象棋规则 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/rules/xiangqi/")({
  component: RulesXiangqiPage,
  loader: loadMeta((locale) => getIntlayerAsync("rules-xiangqi-page", locale)),
  ...staticPage("/rules/xiangqi"),
});

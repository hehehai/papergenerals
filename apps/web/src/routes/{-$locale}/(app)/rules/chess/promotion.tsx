import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { PromotionPage } from "@/components/features/content/rule-topic-pages";
import { loadMeta, staticPage } from "@/content/static-page";

/** 兵的升变 (规则小题, content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/rules/chess/promotion")(
  {
    component: PromotionPage,
    loader: loadMeta((locale) => getIntlayerAsync("promotion-page", locale)),
    ...staticPage("/rules/chess/promotion"),
  }
);

import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { StalematePage } from "@/components/features/content/rule-topic-pages";
import { loadMeta, staticPage } from "@/content/static-page";

/** 逼和 (规则小题, content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/rules/chess/stalemate")(
  {
    component: StalematePage,
    loader: loadMeta((locale) => getIntlayerAsync("stalemate-page", locale)),
    ...staticPage("/rules/chess/stalemate"),
  }
);

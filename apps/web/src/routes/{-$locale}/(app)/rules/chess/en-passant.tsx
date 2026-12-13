import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { EN_PASSANT } from "@/content/rules/en-passant";
import { TopicArticle } from "@/components/features/content/rule-topic-pages";
import { loadMeta, staticPage } from "@/content/static-page";

/** 吃过路兵 (规则小题, content page, docs/内容页开发.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/rules/chess/en-passant"
)({
  component: function EnPassantPage() {
    const words = useIntlayer("en-passant-page");
    return <TopicArticle byline="stockfish" data={EN_PASSANT} words={words} />;
  },
  loader: loadMeta((locale) => getIntlayerAsync("en-passant-page", locale)),
  ...staticPage("/rules/chess/en-passant"),
});

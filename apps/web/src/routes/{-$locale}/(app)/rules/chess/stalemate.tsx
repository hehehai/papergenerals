import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { STALEMATE } from "@/content/rules/stalemate";
import { TopicArticle } from "@/components/features/content/rule-topic-pages";
import { loadMeta, staticPage } from "@/content/static-page";

/** 逼和 (规则小题, content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/rules/chess/stalemate")(
  {
    component: function StalematePage() {
      const words = useIntlayer("stalemate-page");
      return <TopicArticle byline="stockfish" data={STALEMATE} words={words} />;
    },
    loader: loadMeta((locale) => getIntlayerAsync("stalemate-page", locale)),
    ...staticPage("/rules/chess/stalemate"),
  }
);

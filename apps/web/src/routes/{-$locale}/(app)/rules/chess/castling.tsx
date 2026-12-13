import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { CastlingPage } from "@/components/features/content/rule-topic-pages";
import { loadMeta, staticPage } from "@/content/static-page";

/** 王车易位 (规则小题, content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/rules/chess/castling")({
  component: CastlingPage,
  loader: loadMeta((locale) => getIntlayerAsync("castling-page", locale)),
  ...staticPage("/rules/chess/castling"),
});

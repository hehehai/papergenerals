import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { XiangqiPiecesPage } from "@/components/features/content/xiangqi-pieces-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 象棋棋子 (content page, docs/内容页开发.md; threads/51.md). */
export const Route = createFileRoute("/{-$locale}/(app)/rules/xiangqi/pieces")({
  component: XiangqiPiecesPage,
  loader: loadMeta((locale) => getIntlayerAsync("xiangqi-pieces-page", locale)),
  ...staticPage("/rules/xiangqi/pieces"),
});

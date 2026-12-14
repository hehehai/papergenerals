import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { XiangqiMastersPage } from "@/components/features/content/xiangqi-masters-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 中国象棋传奇大师 (content page, docs/内容页开发.md; threads/74.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/players/xiangqi-masters"
)({
  component: XiangqiMastersPage,
  loader: loadMeta((locale) =>
    getIntlayerAsync("xiangqi-masters-page", locale)
  ),
  ...staticPage("/players/xiangqi-masters"),
});

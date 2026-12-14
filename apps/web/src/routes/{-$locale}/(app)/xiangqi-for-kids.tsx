import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { XiangqiForKidsPage } from "@/components/features/content/xiangqi-for-kids-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 少儿象棋入门 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/xiangqi-for-kids")({
  component: XiangqiForKidsPage,
  loader: loadMeta((locale) =>
    getIntlayerAsync("xiangqi-for-kids-page", locale)
  ),
  ...staticPage("/xiangqi-for-kids"),
});

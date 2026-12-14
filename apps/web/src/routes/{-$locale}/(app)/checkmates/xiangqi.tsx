import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { CheckmatesXiangqiPage } from "@/components/features/content/checkmates-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 象棋基本杀法 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/checkmates/xiangqi")({
  component: CheckmatesXiangqiPage,
  loader: loadMeta((locale) =>
    getIntlayerAsync("checkmates-xiangqi-page", locale)
  ),
  ...staticPage("/checkmates/xiangqi"),
});

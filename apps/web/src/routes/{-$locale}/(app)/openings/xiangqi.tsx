import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { OpeningsXiangqiPage } from "@/components/features/content/openings-xiangqi-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 象棋开局入门 (content page, docs/内容页开发.md; project threads/64.md). */
export const Route = createFileRoute("/{-$locale}/(app)/openings/xiangqi")({
  component: OpeningsXiangqiPage,
  loader: loadMeta((locale) =>
    getIntlayerAsync("openings-xiangqi-page", locale)
  ),
  ...staticPage("/openings/xiangqi"),
});

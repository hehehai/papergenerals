import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { LunarNewYearPage } from "@/components/features/content/lunar-new-year-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 春节和孩子下象棋 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/lunar-new-year")({
  component: LunarNewYearPage,
  loader: loadMeta((locale) => getIntlayerAsync("lunar-new-year-page", locale)),
  ...staticPage("/lunar-new-year"),
});

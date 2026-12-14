import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { BenefitsOfChessPage } from "@/components/features/content/benefits-of-chess-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 下棋对孩子的好处 (content page, docs/内容页开发.md; threads/51.md). */
export const Route = createFileRoute("/{-$locale}/(app)/benefits-of-chess")({
  component: BenefitsOfChessPage,
  loader: loadMeta((locale) =>
    getIntlayerAsync("benefits-of-chess-page", locale)
  ),
  ...staticPage("/benefits-of-chess"),
});

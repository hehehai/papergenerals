import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ChessTermsPage } from "@/components/features/content/chess-terms-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 国际象棋术语中英对照 (content page, docs/内容页开发.md; threads/35.md). */
export const Route = createFileRoute("/{-$locale}/(app)/chess-terms")({
  component: ChessTermsPage,
  loader: loadMeta((locale) => getIntlayerAsync("chess-terms-page", locale)),
  ...staticPage("/chess-terms"),
});

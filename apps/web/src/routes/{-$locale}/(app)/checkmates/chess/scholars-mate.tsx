import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ScholarsMatePage } from "@/components/features/content/scholars-mate-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 学者杀法 / Scholar's Mate (content page, docs/内容页开发.md). */
export const Route = createFileRoute(
  "/{-$locale}/(app)/checkmates/chess/scholars-mate"
)({
  component: ScholarsMatePage,
  loader: loadMeta((locale) =>
    getIntlayerAsync("checkmates-scholars-mate-page", locale)
  ),
  ...staticPage("/checkmates/chess/scholars-mate"),
});

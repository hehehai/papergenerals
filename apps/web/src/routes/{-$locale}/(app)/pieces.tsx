import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { PiecesPage } from "@/components/features/pieces/pieces-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 开放的森林套装 (CC BY 4.0): free SVG pieces, the license, how to credit. */
export const Route = createFileRoute("/{-$locale}/(app)/pieces")({
  component: PiecesPage,
  loader: loadMeta((locale) => getIntlayerAsync("pieces-page", locale)),
  ...staticPage("/pieces", { og: "workshop", type: "website" }),
});

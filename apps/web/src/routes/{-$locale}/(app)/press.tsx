import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { PressPage } from "@/components/features/press/press-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 媒体素材 (docs/SEO.md §15): descriptions, logo, screenshots, how to link. */
export const Route = createFileRoute("/{-$locale}/(app)/press")({
  component: PressPage,
  loader: loadMeta((locale) => getIntlayerAsync("press-page", locale)),
  ...staticPage("/press", { og: "home", type: "website" }),
});

import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { JuditPolgarPage } from "@/components/features/content/judit-polgar-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 朱迪特·波尔加与传奇女子国际象棋手 (content page, docs/内容页开发.md; threads/91.md). */
export const Route = createFileRoute("/{-$locale}/(app)/players/judit-polgar")({
  component: JuditPolgarPage,
  loader: loadMeta((locale) => getIntlayerAsync("judit-polgar-page", locale)),
  ...staticPage("/players/judit-polgar"),
});

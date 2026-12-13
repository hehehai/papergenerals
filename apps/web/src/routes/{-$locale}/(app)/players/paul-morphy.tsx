import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { PaulMorphyPage } from "@/components/features/content/paul-morphy-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 保罗·莫菲：现代国际象棋开局法则之父 (content page, docs/内容页开发.md; threads/92.md). */
export const Route = createFileRoute("/{-$locale}/(app)/players/paul-morphy")({
  component: PaulMorphyPage,
  loader: loadMeta((locale) => getIntlayerAsync("paul-morphy-page", locale)),
  ...staticPage("/players/paul-morphy"),
});

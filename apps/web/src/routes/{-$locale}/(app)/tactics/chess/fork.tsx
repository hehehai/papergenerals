import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { TacticsForkPage } from "@/components/features/content/tactics-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 双攻 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/tactics/chess/fork")({
  component: TacticsForkPage,
  loader: loadMeta((locale) => getIntlayerAsync("tactics-fork-page", locale)),
  ...staticPage("/tactics/chess/fork"),
});

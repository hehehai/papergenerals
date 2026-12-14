import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { MikhailTalPage } from "@/components/features/content/mikhail-tal-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 米哈伊尔·塔尔：「里加魔术师」与弃子攻杀艺术 (content page, docs/内容页开发.md; threads/93.md). */
export const Route = createFileRoute("/{-$locale}/(app)/players/mikhail-tal")({
  component: MikhailTalPage,
  loader: loadMeta((locale) => getIntlayerAsync("mikhail-tal-page", locale)),
  ...staticPage("/players/mikhail-tal"),
});

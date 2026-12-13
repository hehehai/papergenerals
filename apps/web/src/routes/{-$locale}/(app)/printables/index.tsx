import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { PrintablesPage } from "@/components/features/printables/printables-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 打印资料 (docs/内容页开发.md §9). */
export const Route = createFileRoute("/{-$locale}/(app)/printables/")({
  component: PrintablesPage,
  loader: loadMeta((locale) => getIntlayerAsync("printables-page", locale)),
  ...staticPage("/printables", { type: "website" }),
});

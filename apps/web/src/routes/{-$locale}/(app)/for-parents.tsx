import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ForParentsPage } from "@/components/features/content/for-parents-page";
import { loadMeta, staticPage } from "@/content/static-page";

/** 家长指南 (content page, docs/内容页开发.md). */
export const Route = createFileRoute("/{-$locale}/(app)/for-parents")({
  component: ForParentsPage,
  loader: loadMeta((locale) => getIntlayerAsync("for-parents-page", locale)),
  ...staticPage("/for-parents"),
});

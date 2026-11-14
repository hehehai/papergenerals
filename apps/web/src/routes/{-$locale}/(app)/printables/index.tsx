import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { PrintablesPage } from "@/components/features/printables/printables-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 打印资料 (docs/内容页开发.md §9). */
export const Route = createFileRoute("/{-$locale}/(app)/printables/")({
  component: PrintablesPage,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("printables-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      og: "learn",
      type: "website",
      url: "/printables",
    }),
});

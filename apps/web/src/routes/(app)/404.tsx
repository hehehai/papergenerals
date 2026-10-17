import { createFileRoute } from "@tanstack/react-router";
import { NotFoundPage } from "@/components/features/app/layout/not-found";
import { createPageMeta } from "@/lib/seo";

const notFoundMeta = createPageMeta({
  title: "页面不存在",
  description: "你要找的页面不存在。",
  noIndex: true,
});

export const Route = createFileRoute("/(app)/404")({
  component: NotFoundPage,
  head: () => ({
    meta: notFoundMeta.meta,
    links: notFoundMeta.links,
  }),
});

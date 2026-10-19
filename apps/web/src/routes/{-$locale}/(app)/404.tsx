import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { NotFoundPage } from "@/components/features/app/layout/not-found";
import { toLocale } from "@/lib/i18n";
import { createPageMeta } from "@/lib/seo";

export const Route = createFileRoute("/{-$locale}/(app)/404")({
  component: NotFoundPage,
  loader: async ({ params }) => {
    const { meta } = await getIntlayerAsync(
      "not-found-page",
      toLocale(params.locale)
    );
    return { title: meta.title, description: meta.description };
  },
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      title: loaderData?.title,
      description: loaderData?.description,
      noIndex: true,
    }),
});

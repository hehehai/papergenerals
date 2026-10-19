import { createFileRoute, notFound } from "@tanstack/react-router";
import { getIntlayer } from "intlayer";
import { NotFoundPage } from "@/components/features/app/layout/not-found";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

// Any other path (`/nope`, `/en/a/b/c`, `/xyz/about`): the site 404 inside
// the (app) header/footer layout, with a 404 status.
export const Route = createFileRoute("/{-$locale}/(app)/$")({
  loader: () => {
    throw notFound();
  },
  notFoundComponent: NotFoundPage,
  // The loader never returns, so the title is read statically.
  head: ({ params }) =>
    createPageMeta({
      locale: params.locale,
      ...metaOf(getIntlayer("not-found-page", toLocale(params.locale))),
      noIndex: true,
    }),
});

import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { SignIn } from "@/components/features/app/auth/signin";
import { toLocale } from "@/lib/i18n";
import { signinSearch } from "@/lib/search-params";
import { createPageMeta, metaOf } from "@/lib/seo";

export const Route = createFileRoute("/{-$locale}/(auth)/signin")({
  validateSearch: signinSearch,
  component: SignIn,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("signin-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      url: "/signin",
      noIndex: true,
    }),
});

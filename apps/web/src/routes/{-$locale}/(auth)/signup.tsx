import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { SignUp } from "@/components/features/app/auth/signup";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

export const Route = createFileRoute("/{-$locale}/(auth)/signup")({
  component: SignUp,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("signup-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      url: "/signup",
      noIndex: true,
    }),
});

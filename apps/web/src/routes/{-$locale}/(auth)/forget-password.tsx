import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ForgotPassword } from "@/components/features/app/auth/forgot-password";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

export const Route = createFileRoute("/{-$locale}/(auth)/forget-password")({
  component: ForgotPassword,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("forget-password-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      url: "/forget-password",
      noIndex: true,
    }),
});

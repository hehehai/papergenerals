import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import z from "zod";
import { SignIn } from "@/components/features/app/auth/signin";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

const routeSearchSchema = z.object({
  mode: z.enum(["email", "email-otp", "password"]).default("email").nullish(),
  error: z.string().nullish(),
  error_description: z.string().nullish(),
});

export const Route = createFileRoute("/{-$locale}/(auth)/signin")({
  validateSearch: routeSearchSchema,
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

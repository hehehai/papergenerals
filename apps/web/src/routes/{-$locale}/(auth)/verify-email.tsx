import { createFileRoute } from "@tanstack/react-router";
import { getIntlayer } from "intlayer";
import { VerifyEmailInvalid } from "@/components/features/app/auth/verify-email-invalid";
import { VerifyEmailSuccess } from "@/components/features/app/auth/verify-email-success";
import { client } from "@/lib/orpc";
import { toLocale } from "@/lib/i18n";
import { emailLinkSearch } from "@/lib/search-params";
import { createPageMeta, metaOf } from "@/lib/seo";

export const Route = createFileRoute("/{-$locale}/(auth)/verify-email")({
  validateSearch: emailLinkSearch,
  beforeLoad: async ({ search }) => {
    const { token } = search;
    const result = await client.auth.verifyEmail({ token });
    return result;
  },
  component: RouteComponent,
  errorComponent: VerifyEmailInvalid,
  // Static resolution (both languages in the chunk): this route's loader
  // data slot is used by the verification result.
  head: ({ params }) =>
    createPageMeta({
      locale: params.locale,
      ...metaOf(getIntlayer("verify-email-page", toLocale(params.locale))),
      url: "/verify-email",
      noIndex: true,
    }),
});

function RouteComponent() {
  const { email } = Route.useSearch();
  const success = Route.useLoaderData();

  if (success) {
    return <VerifyEmailSuccess />;
  }

  return <VerifyEmailInvalid email={email} />;
}

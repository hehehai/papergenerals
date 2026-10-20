import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { ResetPasswordForm } from "@/components/features/app/auth/reset-password-form";
import { ResetPasswordInvalid } from "@/components/features/app/auth/reset-password-invalid";
import { toLocale } from "@/lib/i18n";
import { emailLinkSearch } from "@/lib/search-params";
import { createPageMeta, metaOf } from "@/lib/seo";

export const Route = createFileRoute("/{-$locale}/(auth)/reset-password")({
  component: RouteComponent,
  validateSearch: emailLinkSearch,
  errorComponent: ResetPasswordInvalid,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("reset-password-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({
      locale: params.locale,
      ...loaderData,
      url: "/reset-password",
      noIndex: true,
    }),
});

function RouteComponent() {
  const { token, email } = Route.useSearch();

  if (!(email && token)) {
    return <ResetPasswordInvalid />;
  }

  // Render the password reset form - OTP will be validated when user submits
  return <ResetPasswordForm email={email} token={token} />;
}

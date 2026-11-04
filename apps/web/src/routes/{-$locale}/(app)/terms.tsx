import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { LegalPage } from "@/components/features/app/legal/legal-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 服务条款 (draft wording, to be reviewed: privacy.content.ts / terms.content.ts). */
export const Route = createFileRoute("/{-$locale}/(app)/terms")({
  component: TermsPage,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("terms-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({ locale: params.locale, ...loaderData, url: "/terms" }),
});

function TermsPage() {
  const c = useIntlayer("terms-page");
  return (
    <LegalPage
      lead={c.lead}
      path="/terms"
      sections={c.sections.map((s) => ({
        heading: s.heading,
        paragraphs: s.paragraphs,
        contact: "contact" in s && Boolean(s.contact),
        privacy: "privacy" in s && Boolean(s.privacy),
      }))}
      title={c.title}
    />
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import { LegalPage } from "@/components/features/app/legal/legal-page";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

/** 隐私政策 (draft wording, to be reviewed: privacy.content.ts / terms.content.ts). */
export const Route = createFileRoute("/{-$locale}/(app)/privacy")({
  component: PrivacyPage,
  loader: async ({ params }) =>
    metaOf(await getIntlayerAsync("privacy-page", toLocale(params.locale))),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({ locale: params.locale, ...loaderData, url: "/privacy" }),
});

function PrivacyPage() {
  const c = useIntlayer("privacy-page");
  return (
    <LegalPage
      lead={c.lead}
      path="/privacy"
      sections={c.sections.map((s) => ({
        heading: s.heading,
        paragraphs: s.paragraphs,
        contact: "contact" in s && Boolean(s.contact),
      }))}
      title={c.title}
    />
  );
}

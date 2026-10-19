import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import {
  AccountPageHeader,
  SettingsPanel,
} from "@/components/features/app/account/settings-panel";
import { AccountTab } from "@/components/features/app/profile/account-tab";
import { SessionTab } from "@/components/features/app/profile/session-tab";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

export const Route = createFileRoute(
  "/{-$locale}/(app)/(user)/account/profile"
)({
  component: AccountProfilePage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("account-profile-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({ locale: params.locale, ...loaderData, noIndex: true }),
});

function AccountProfilePage() {
  const c = useIntlayer("account-profile-page");
  return (
    <div className="space-y-8">
      <AccountPageHeader
        description={c.description}
        eyebrow={c.eyebrow}
        title={c.title}
      />
      <SettingsPanel title={c.profilePanel}>
        <AccountTab />
      </SettingsPanel>
      <SettingsPanel title={c.securityPanel}>
        <SessionTab />
      </SettingsPanel>
    </div>
  );
}

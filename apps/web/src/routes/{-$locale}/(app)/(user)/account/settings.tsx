import { createFileRoute } from "@tanstack/react-router";
import { getIntlayerAsync } from "intlayer";
import { useIntlayer } from "react-intlayer";
import {
  AccountPageHeader,
  SettingsPanel,
} from "@/components/features/app/account/settings-panel";
import { DataManagementTab } from "@/components/features/app/profile/data-management-tab";
import { BoardQualitySetting } from "@/components/features/game/common/board-quality-setting";
import { SoundSettingsPanel } from "@/components/features/game/common/sound-settings";
import { AppInfo } from "@/components/features/pwa/app-card";
import { toLocale } from "@/lib/i18n";
import { createPageMeta, metaOf } from "@/lib/seo";

export const Route = createFileRoute(
  "/{-$locale}/(app)/(user)/account/settings"
)({
  component: AccountSettingsPage,
  loader: async ({ params }) =>
    metaOf(
      await getIntlayerAsync("account-settings-page", toLocale(params.locale))
    ),
  staleTime: Number.POSITIVE_INFINITY,
  head: ({ params, loaderData }) =>
    createPageMeta({ locale: params.locale, ...loaderData, noIndex: true }),
});

function AccountSettingsPage() {
  const c = useIntlayer("account-settings-page");
  const { about: app } = useIntlayer("pwa");
  const quality = useIntlayer("board-quality");
  return (
    <div className="space-y-8">
      <AccountPageHeader
        description={c.description}
        eyebrow={c.eyebrow}
        title={c.title}
      />
      {/* The sound controls themselves are translated in phase 2. */}
      <SettingsPanel description={c.soundHint} title={c.sound}>
        <SoundSettingsPanel className="max-w-[560px]" />
      </SettingsPanel>
      <SettingsPanel title={quality.title}>
        <BoardQualitySetting className="max-w-[560px]" />
      </SettingsPanel>
      <SettingsPanel title={app.title}>
        <div className="max-w-[560px]" data-testid="settings-app">
          <AppInfo />
        </div>
      </SettingsPanel>
      <SettingsPanel title={c.data}>
        <DataManagementTab />
      </SettingsPanel>
    </div>
  );
}

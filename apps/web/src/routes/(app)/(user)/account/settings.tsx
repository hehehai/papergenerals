import { createFileRoute } from "@tanstack/react-router";
import {
  AccountPageHeader,
  SettingsPanel,
} from "@/components/features/app/account/settings-panel";
import { AppearanceTab } from "@/components/features/app/profile/appearance-tab";
import { DataManagementTab } from "@/components/features/app/profile/data-management-tab";
import { SoundSettingsPanel } from "@/components/features/game/sound-settings";
import { createPageMeta } from "@/lib/seo";

const settingsMeta = createPageMeta({ title: "设置", noIndex: true });

export const Route = createFileRoute("/(app)/(user)/account/settings")({
  component: AccountSettingsPage,
  head: () => ({ meta: settingsMeta.meta }),
});

function AccountSettingsPage() {
  return (
    <div className="space-y-8">
      <AccountPageHeader
        description="调整界面外观和声音，管理你的账号数据。"
        eyebrow="账号"
        title="设置"
      />
      <SettingsPanel title="外观">
        <AppearanceTab />
      </SettingsPanel>
      <SettingsPanel
        description="音效、棋子语音和背景音乐的开关与音量（只保存在这台设备上）。"
        title="声音"
      >
        <SoundSettingsPanel className="max-w-[560px]" />
      </SettingsPanel>
      <SettingsPanel title="数据管理">
        <DataManagementTab />
      </SettingsPanel>
    </div>
  );
}

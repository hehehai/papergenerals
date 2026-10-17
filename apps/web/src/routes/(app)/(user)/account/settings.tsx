import { createFileRoute } from "@tanstack/react-router";
import { SettingsPanel } from "@/components/features/app/account/settings-panel";
import { AppearanceTab } from "@/components/features/app/profile/appearance-tab";
import { DataManagementTab } from "@/components/features/app/profile/data-management-tab";
import { createPageMeta } from "@/lib/seo";

const settingsMeta = createPageMeta({ title: "设置", noIndex: true });

export const Route = createFileRoute("/(app)/(user)/account/settings")({
  component: AccountSettingsPage,
  head: () => ({ meta: settingsMeta.meta }),
});

function AccountSettingsPage() {
  return (
    <div className="space-y-8">
      <header>
        <p className="font-medium text-[11px] text-brand uppercase tracking-[0.16em]">
          账号
        </p>
        <h1 className="mt-2 text-balance font-medium text-3xl tracking-tight">
          设置
        </h1>
        <p className="mt-2 text-muted-foreground text-sm">
          调整界面外观，管理你的账号数据。
        </p>
      </header>
      <SettingsPanel title="外观">
        <AppearanceTab />
      </SettingsPanel>
      <SettingsPanel title="数据管理">
        <DataManagementTab />
      </SettingsPanel>
    </div>
  );
}

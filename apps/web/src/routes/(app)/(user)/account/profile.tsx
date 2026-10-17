import { createFileRoute } from "@tanstack/react-router";
import { SettingsPanel } from "@/components/features/app/account/settings-panel";
import { AccountTab } from "@/components/features/app/profile/account-tab";
import { SessionTab } from "@/components/features/app/profile/session-tab";
import { createPageMeta } from "@/lib/seo";

const profileMeta = createPageMeta({ title: "个人资料", noIndex: true });

export const Route = createFileRoute("/(app)/(user)/account/profile")({
  component: AccountProfilePage,
  head: () => ({ meta: profileMeta.meta }),
});

function AccountProfilePage() {
  return (
    <div className="space-y-8">
      <SettingsPanel title="个人资料与账号">
        <AccountTab />
      </SettingsPanel>
      <SettingsPanel title="账号安全">
        <SessionTab />
      </SettingsPanel>
    </div>
  );
}

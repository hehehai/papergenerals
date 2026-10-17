import { createFileRoute } from "@tanstack/react-router";
import { SettingsPanel } from "@/components/features/app/account/settings-panel";
import { SubscriptionTab } from "@/components/features/app/profile/subscription-tab";
import { createPageMeta } from "@/lib/seo";

const subscriptionMeta = createPageMeta({ title: "订阅", noIndex: true });

export const Route = createFileRoute("/(app)/(user)/account/subscription")({
  component: AccountSubscriptionPage,
  head: () => ({ meta: subscriptionMeta.meta }),
});

function AccountSubscriptionPage() {
  return (
    <SettingsPanel title="订阅">
      <SubscriptionTab />
    </SettingsPanel>
  );
}

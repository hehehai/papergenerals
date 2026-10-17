import { createFileRoute } from "@tanstack/react-router";
import { AccountPageHeader } from "@/components/features/app/account/settings-panel";
import { SubscriptionTab } from "@/components/features/app/profile/subscription-tab";
import { createPageMeta } from "@/lib/seo";

const subscriptionMeta = createPageMeta({ title: "订阅", noIndex: true });

export const Route = createFileRoute("/(app)/(user)/account/subscription")({
  component: AccountSubscriptionPage,
  head: () => ({ meta: subscriptionMeta.meta }),
});

function AccountSubscriptionPage() {
  return (
    <div className="space-y-8">
      <AccountPageHeader
        description="查看当前方案、AI 润色额度和账单记录。"
        eyebrow="账号"
        title="订阅"
      />
      <SubscriptionTab />
    </div>
  );
}

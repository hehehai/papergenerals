import { site } from "@papergenerals/common";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { AccountPageHeader } from "@/components/features/app/account/settings-panel";
import { SubscriptionTab } from "@/components/features/app/profile/subscription-tab";
import { getIntlayer } from "intlayer";
import { toLocale } from "@/lib/i18n";
import { createPageMeta } from "@/lib/seo";

export const Route = createFileRoute(
  "/{-$locale}/(app)/(user)/account/subscription"
)({
  // Paid plans are hidden for now: the site 404 (see site.billingEnabled).
  beforeLoad: () => {
    if (!site.billingEnabled) throw notFound();
  },
  component: AccountSubscriptionPage,
  head: ({ params }) =>
    createPageMeta({
      locale: params.locale,
      title: getIntlayer("billing-meta", toLocale(params.locale)).subscription
        .title,
      noIndex: true,
    }),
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

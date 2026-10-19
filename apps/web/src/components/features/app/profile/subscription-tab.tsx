import {
  normalizeSubscriptionPlan,
  SUBSCRIPTION_PLAN_FEATURES,
  SubscriptionPlan,
} from "@papergenerals/common";
import { useMutation, useQuery } from "@tanstack/react-query";

import { LocalizedLink } from "@/components/i18n/localized-link";
import { toast } from "sonner";
import { DoodleBadge, DoodleButton, DoodleCard } from "@/components/doodle";
import {
  PanelHeading,
  PanelRow,
  SettingsPanel,
} from "@/components/features/app/account/settings-panel";
import { SubscriptionStatusDoodleBadge } from "@/components/features/common/subscription/subscription-status-doodle-badge";
import { authClient } from "@/lib/auth-client";
import { useAuthErrors } from "@/lib/auth-errors";
import { formatDateTime } from "@/lib/formatters";
import { orpc } from "@/lib/orpc";
import {
  getBillingCycleLabel,
  getPlanLabel,
  getSubscriptionStatusLabel,
} from "@/lib/subscription";
import { getSessionSubscriptionSnapshot } from "@/lib/subscription-snapshot";

type PolarOrder = {
  id: string;
  created_at: Date | string | null;
  status: string;
  total_amount: number;
  currency: string;
  product?: {
    name?: string | null;
  } | null;
};

export function SubscriptionTab() {
  // Paid plans are hidden for now; this page is not translated yet.
  const { thrownError: getThrownErrorMessage } = useAuthErrors();
  const { data: session } = authClient.useSession();

  const { data: profile } = useQuery({
    ...orpc.app.user.getProfile.queryOptions(),
    enabled: !!session,
  });

  const { data: aiQuota } = useQuery({
    ...orpc.app.ai.quota.queryOptions(),
    enabled: !!session,
  });

  const { data: customerState, isLoading: isStateLoading } = useQuery({
    queryKey: ["polar", "customer-state"],
    queryFn: async () => {
      const result = await authClient.customer.state();
      if (result.error) {
        throw new Error(result.error.message);
      }
      return result.data;
    },
    enabled: !!session,
  });

  const { data: ordersData, isLoading: isOrdersLoading } = useQuery({
    queryKey: ["polar", "orders"],
    queryFn: async () => {
      const result = await authClient.customer.orders.list({
        query: {
          limit: 10,
          productBillingType: "recurring",
        },
      });
      if (result.error) {
        throw new Error(result.error.message);
      }
      return result.data;
    },
    enabled: !!session,
  });

  const portalMutation = useMutation({
    mutationFn: async () => {
      const result = await authClient.customer.portal({ redirect: true });
      if (result.error) {
        throw new Error(result.error.message);
      }
      return result.data;
    },
    onSuccess: (portalData) => {
      if (portalData?.url) {
        window.location.href = portalData.url;
      }
    },
  });

  const handleOpenPortal = async () => {
    try {
      await portalMutation.mutateAsync();
    } catch (error) {
      toast.error(
        getThrownErrorMessage(error, "无法打开账单管理页面，请稍后再试")
      );
    }
  };

  if (!session) {
    return (
      <DoodleCard className="space-y-4 p-6" tone="white">
        <PanelHeading description="登录后即可管理你的订阅。">订阅</PanelHeading>
        <DoodleButton render={<LocalizedLink to="/signin" />} tone="red">
          登录
        </DoodleButton>
      </DoodleCard>
    );
  }

  const activeSubscription = customerState?.active_subscriptions?.[0];
  const sessionSnapshot = getSessionSubscriptionSnapshot(session.user);
  const snapshot = profile?.subscription ?? sessionSnapshot;
  const plan = snapshot?.plan ?? SubscriptionPlan.FREE;
  const status = activeSubscription?.status ?? snapshot?.status ?? "FREE";
  const cycle =
    activeSubscription?.recurring_interval === "year"
      ? "yearly"
      : activeSubscription?.recurring_interval === "month"
        ? "monthly"
        : snapshot?.cycle;
  const periodEnd =
    activeSubscription?.current_period_end ?? snapshot?.periodEnd;
  const orders = (ordersData?.items ?? []) as PolarOrder[];

  return (
    <div className="space-y-8">
      <SettingsPanel
        description="查看当前权益和续费信息。账单与订阅变更请前往 Polar 客户中心管理。"
        title="当前方案"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-brush text-4xl text-ink">
            {getPlanLabel(plan)}
          </span>
          <SubscriptionStatusDoodleBadge status={status} />
        </div>
        <dl className="mt-4 max-w-xl">
          <InfoRow label="方案" value={getPlanLabel(plan)} />
          <InfoRow label="状态" value={getSubscriptionStatusLabel(status)} />
          <InfoRow label="计费周期" value={getBillingCycleLabel(cycle)} />
          <InfoRow label="本期结束" value={formatDateTime(periodEnd, "—")} />
          <InfoRow
            label="AI 润色"
            value={
              aiQuota
                ? `每天 ${aiQuota.limit} 次，今天还剩 ${aiQuota.remaining} 次`
                : `每天 ${SUBSCRIPTION_PLAN_FEATURES[normalizeSubscriptionPlan(plan)].aiPolishPerDay} 次`
            }
          />
        </dl>
        <div className="mt-5 flex flex-wrap gap-3">
          <DoodleButton
            loading={portalMutation.isPending}
            onClick={handleOpenPortal}
            size="sm"
          >
            {portalMutation.isPending ? "正在打开…" : "管理订阅"}
          </DoodleButton>
          <DoodleButton
            render={<LocalizedLink to="/prices" />}
            size="sm"
            tone="yellow"
          >
            查看方案
          </DoodleButton>
        </div>
      </SettingsPanel>

      <SettingsPanel
        description="最近的订阅订单（来自 Polar）。"
        title="账单记录"
      >
        {orders.length > 0 ? (
          <div>
            {orders.map((order) => (
              <PanelRow
                actions={
                  <span className="flex items-center gap-2">
                    <DoodleBadge tone="plain">
                      {getOrderStatusLabel(order.status)}
                    </DoodleBadge>
                    <span className="font-cute text-ink text-lg tabular-nums">
                      {formatOrderAmount(order.total_amount, order.currency)}
                    </span>
                  </span>
                }
                description={formatDateTime(order.created_at, "—")}
                key={order.id}
                title={order.product?.name ?? "订阅"}
              />
            ))}
          </div>
        ) : (
          <p className="font-hand text-faint text-xl">
            {isOrdersLoading ? "正在翻账本…" : "暂无账单记录。"}
          </p>
        )}
      </SettingsPanel>

      {isStateLoading && (
        <p className="font-read text-pencil-muted text-sm">正在加载订阅信息…</p>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-ink/15 border-b-2 border-dashed py-2 last:border-b-0">
      <dt className="font-cute text-pencil-muted">{label}</dt>
      <dd className="text-right font-cute text-ink">{value}</dd>
    </div>
  );
}
const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "待支付",
  paid: "已支付",
  refunded: "已退款",
  partially_refunded: "部分退款",
  void: "已作废",
};

function getOrderStatusLabel(status: string): string {
  return (
    ORDER_STATUS_LABELS[status.toLowerCase()] ??
    status.replaceAll("_", " ").toUpperCase()
  );
}

function formatOrderAmount(amountInCents: number, currency: string): string {
  return new Intl.NumberFormat("zh-CN", {
    style: "currency",
    currency: currency.toUpperCase(),
  }).format(amountInCents / 100);
}

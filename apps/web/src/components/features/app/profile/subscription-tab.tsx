import {
  normalizeSubscriptionPlan,
  SubscriptionPlan,
} from "@papergenerals/common";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { SubscriptionStatusBadge } from "@/components/features/common/subscription/subscription-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";
import { getThrownErrorMessage } from "@/lib/auth-errors";
import { formatDateTime } from "@/lib/formatters";
import { orpc } from "@/lib/orpc";
import {
  getAiQuotaLabel,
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
      <div className="space-y-4">
        <h3 className="text-balance font-medium">订阅</h3>
        <p className="text-pretty text-muted-foreground text-sm">
          登录后即可管理你的订阅。
        </p>
        <Button nativeButton={false} render={<Link to="/signin" />}>
          登录
        </Button>
      </div>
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
    <div className="space-y-6">
      <section className="space-y-3">
        <div>
          <h3 className="text-balance font-medium">当前方案</h3>
          <p className="text-pretty text-muted-foreground text-sm">
            查看当前权益和续费信息。
          </p>
        </div>

        <Card>
          <CardHeader className="flex items-start justify-between gap-3 sm:flex-row">
            <div className="space-y-1">
              <CardTitle className="text-balance">
                {getPlanLabel(plan)}
              </CardTitle>
              <CardDescription className="text-pretty">
                账单与订阅变更请前往 Polar 客户中心管理。
              </CardDescription>
            </div>
            <SubscriptionStatusBadge status={status} />
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <InfoRow label="方案" value={getPlanLabel(plan)} />
            <InfoRow label="状态" value={getSubscriptionStatusLabel(status)} />
            <InfoRow label="计费周期" value={getBillingCycleLabel(cycle)} />
            <InfoRow label="本期结束" value={formatDateTime(periodEnd, "—")} />
            <InfoRow
              label="AI 润色"
              value={
                aiQuota
                  ? `${aiQuota.limit} 次/天${aiQuota.fineQuality ? " · 精绘" : ""}，今天还剩 ${aiQuota.remaining} 次`
                  : getAiQuotaLabel(normalizeSubscriptionPlan(plan)).replace(
                      "AI 润色 ",
                      ""
                    )
              }
            />
          </CardContent>
          <CardFooter>
            <Button
              disabled={portalMutation.isPending}
              onClick={handleOpenPortal}
              variant="outline"
            >
              {portalMutation.isPending ? "正在打开…" : "管理订阅"}
            </Button>
          </CardFooter>
        </Card>
      </section>

      <section className="space-y-3">
        <div>
          <h3 className="text-balance font-medium">账单记录</h3>
          <p className="text-pretty text-muted-foreground text-sm">
            最近的订阅订单（来自 Polar）。
          </p>
        </div>

        <Card>
          <CardContent className="pt-6">
            {orders.length > 0 ? (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 text-sm"
                    key={order.id}
                  >
                    <div className="space-y-1">
                      <p className="font-medium">
                        {order.product?.name ?? "订阅"}
                      </p>
                      <p className="text-muted-foreground text-xs">
                        {formatDateTime(order.created_at, "—")}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">
                        {getOrderStatusLabel(order.status)}
                      </Badge>
                      <span className="font-medium tabular-nums">
                        {formatOrderAmount(order.total_amount, order.currency)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground text-sm">暂无账单记录。</p>
            )}
          </CardContent>
        </Card>
      </section>

      {(isStateLoading || isOrdersLoading) && (
        <p className="text-muted-foreground text-sm">正在加载订阅信息…</p>
      )}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right">{value}</span>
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

import {
  SUBSCRIPTION_PLAN_FEATURES,
  SubscriptionPlan,
  type SubscriptionPlanType,
  site,
} from "@papergenerals/common";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { useState } from "react";
import { toast } from "sonner";
import {
  DoodleButton,
  DoodleCard,
  DoodleSegmented,
  type DoodleTone,
  Scribble,
  Sun,
  Underline,
} from "@/components/doodle";
import { SubscriptionStatusDoodleBadge } from "@/components/features/common/subscription/subscription-status-doodle-badge";
import { authClient } from "@/lib/auth-client";
import { useAuthErrors } from "@/lib/auth-errors";
import { client, orpc } from "@/lib/orpc";
import { getIntlayer } from "intlayer";
import { toLocale } from "@/lib/i18n";
import { pricesSearch } from "@/lib/search-params";
import { createPageMeta } from "@/lib/seo";
import {
  BILLING_CYCLE_OPTIONS,
  type BillingCycleId,
  getBillingCycleLabel,
  getCheckoutSlug,
  getEffectivePlan,
  getPlanLabel,
  PLAN_CARD_DEFINITIONS,
} from "@/lib/subscription";
import {
  getFirstSubscriptionSnapshot,
  getSessionSubscriptionSnapshot,
} from "@/lib/subscription-snapshot";

export const Route = createFileRoute("/{-$locale}/(app)/prices")({
  // Paid plans are hidden for now: the site 404 (see site.billingEnabled).
  beforeLoad: () => {
    if (!site.billingEnabled) throw notFound();
  },
  validateSearch: pricesSearch,
  component: PricingPage,
  head: ({ params }) => {
    const { prices } = getIntlayer("billing-meta", toLocale(params.locale));
    return createPageMeta({
      locale: params.locale,
      title: prices.title,
      description: prices.description,
      url: "/prices",
      // Hidden (the site 404): noindex and no canonical, like any 404.
      noIndex: !site.billingEnabled,
    });
  },
});

function PricingPage() {
  // Paid plans are hidden for now; this page is not translated yet.
  const { thrownError: getThrownErrorMessage } = useAuthErrors();
  const { data: session } = authClient.useSession();
  const { checkout_id: checkoutId } = Route.useSearch();
  const isAuthed = Boolean(session?.user);
  const queryClient = useQueryClient();
  const [billingCycle, setBillingCycle] = useState<BillingCycleId>("monthly");

  const { data: profile } = useQuery({
    ...orpc.app.user.getProfile.queryOptions(),
    enabled: isAuthed,
    staleTime: checkoutId ? 0 : undefined,
    refetchOnMount: checkoutId ? "always" : undefined,
    refetchOnWindowFocus: checkoutId ? true : undefined,
  });

  const { data: syncedSnapshotResponse } = useQuery({
    queryKey: ["billing", "sync-snapshot", checkoutId ?? null],
    enabled: isAuthed && Boolean(checkoutId),
    queryFn: async () => {
      const result = await client.app.user.syncBillingSnapshot();
      await queryClient.invalidateQueries({
        queryKey: orpc.app.user.getProfile.key(),
      });
      return result;
    },
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  const sessionSnapshot = getSessionSubscriptionSnapshot(session?.user);
  const currentSnapshot = getFirstSubscriptionSnapshot(
    syncedSnapshotResponse?.subscription,
    profile?.subscription,
    sessionSnapshot
  );
  const currentPlan = getEffectivePlan(currentSnapshot);
  const currentStatus = currentSnapshot?.status;
  const currentCycle = currentSnapshot?.cycle;

  const checkoutMutation = useMutation({
    mutationFn: async (slug: string) => {
      await client.app.user.ensureBillingCustomer();

      const result = await authClient.checkout({ slug });
      if (result.error) {
        throw new Error(result.error.message);
      }
      return result.data;
    },
    onSuccess: (checkoutData) => {
      if (checkoutData?.url) {
        window.location.href = checkoutData.url;
      }
    },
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

  const handleCheckout = async (plan: SubscriptionPlanType) => {
    const slug = getCheckoutSlug(plan, billingCycle);
    if (!slug) return;

    try {
      await checkoutMutation.mutateAsync(slug);
    } catch (error) {
      toast.error(getThrownErrorMessage(error, "无法打开支付页面，请稍后再试"));
    }
  };

  const handleOpenPortal = async () => {
    try {
      await portalMutation.mutateAsync();
    } catch (error) {
      toast.error(
        getThrownErrorMessage(error, "无法打开账单管理页面，请稍后再试")
      );
    }
  };

  return (
    <div className="container relative mx-auto flex max-w-6xl flex-col gap-8 px-4 pt-12 pb-20">
      <Sun
        animate="spin"
        className="pointer-events-none absolute top-6 right-4 hidden w-24 md:block"
      />
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-balance font-brush text-[2.75rem] text-ink leading-tight md:text-6xl">
          会员与<Underline>价格</Underline>
        </h1>
        <p className="mt-4 text-pretty font-read text-[0.95rem] text-pencil-muted">
          挑一个适合你的方案，随时可以升级或管理订阅。
        </p>
      </div>

      <DoodleSegmented<BillingCycleId>
        aria-label="计费周期"
        className="justify-center"
        onValueChange={setBillingCycle}
        options={BILLING_CYCLE_OPTIONS.map((option) => ({
          value: option.id,
          label: option.label,
        }))}
        tone="yellow"
        value={billingCycle}
      />

      <div className="grid gap-10 pt-4 md:grid-cols-3 md:gap-6 lg:gap-8">
        {[
          SubscriptionPlan.FREE,
          SubscriptionPlan.PRO,
          SubscriptionPlan.PRO_PLUS,
        ].map((plan) => {
          const definition = PLAN_CARD_DEFINITIONS[plan];
          const features = SUBSCRIPTION_PLAN_FEATURES[plan];
          const isCurrent = isAuthed && currentPlan === plan;
          const look = PLAN_LOOK[plan];

          return (
            <DoodleCard
              className="flex flex-col px-6 pt-8 pb-6"
              key={plan}
              rotate={look.rotate}
              tape
              tone="white"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="font-hand text-[2.25rem] text-ink leading-tight">
                  {isCurrent ? (
                    <Scribble color="#e0572e">{features.label}</Scribble>
                  ) : (
                    features.label
                  )}
                </h2>
                {isCurrent && (
                  <span className="flex flex-col items-end gap-1">
                    <span className="rotate-3 font-hand text-crayon-red text-xl">
                      当前方案
                    </span>
                    <SubscriptionStatusDoodleBadge status={currentStatus} />
                  </span>
                )}
              </div>
              <p className="mt-2 min-h-[2.75rem] text-pretty font-read text-pencil-muted text-sm leading-relaxed">
                {definition.description}
              </p>
              <p className="mt-4 font-cute text-[1.75rem] text-ink">
                {plan === SubscriptionPlan.FREE
                  ? "免费"
                  : billingCycle === "yearly"
                    ? "按年付费"
                    : "按月付费"}
              </p>

              <ul className="mt-4 mb-6 space-y-2 font-cute text-[1.0625rem] text-ink-soft">
                {definition.features.map((feature) => (
                  <PlanFeature key={feature}>{feature}</PlanFeature>
                ))}
                <PlanFeature>
                  自定义棋子：最多{" "}
                  {features.maxPieceSets.toLocaleString("zh-CN")} 套
                </PlanFeature>
              </ul>

              <div className="mt-auto">
                {isAuthed ? (
                  plan === SubscriptionPlan.FREE ? (
                    <DoodleButton
                      block
                      disabled={isCurrent || portalMutation.isPending}
                      onClick={handleOpenPortal}
                      tone="plain"
                    >
                      {isCurrent ? "当前方案" : "前往管理"}
                    </DoodleButton>
                  ) : isCurrent ? (
                    <DoodleButton
                      block
                      loading={portalMutation.isPending}
                      onClick={handleOpenPortal}
                      tone="plain"
                    >
                      {portalMutation.isPending ? "正在打开…" : "管理订阅"}
                    </DoodleButton>
                  ) : (
                    <DoodleButton
                      block
                      disabled={checkoutMutation.isPending}
                      onClick={() => handleCheckout(plan)}
                      tone={look.cta}
                    >
                      {checkoutMutation.isPending ? "正在跳转…" : "升级"}
                    </DoodleButton>
                  )
                ) : (
                  <DoodleButton
                    block
                    render={<LocalizedLink to="/signin" />}
                    tone={look.cta}
                  >
                    登录后订阅
                  </DoodleButton>
                )}
              </div>
            </DoodleCard>
          );
        })}
      </div>

      {/* AI polish is the same for every plan, so it is one shared note. */}
      <p className="-mt-2 text-center font-hand text-2xl text-ink-soft">
        所有方案都包含：AI 润色 每天{" "}
        {SUBSCRIPTION_PLAN_FEATURES[SubscriptionPlan.FREE].aiPolishPerDay} 次 ✎
      </p>

      {isAuthed && (
        <DoodleCard
          className="mx-auto w-full max-w-3xl px-5 py-3.5"
          shadow={false}
          tone="ghost"
        >
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-cute text-[1.0625rem] text-ink-soft">
            <span>
              当前方案：
              <span className="text-ink">{getPlanLabel(currentPlan)}</span>
            </span>
            <span className="flex items-center gap-1.5">
              状态：
              <SubscriptionStatusDoodleBadge status={currentStatus} />
            </span>
            <span>计费周期：{getBillingCycleLabel(currentCycle)}</span>
          </div>
        </DoodleCard>
      )}
    </div>
  );
}

const PLAN_LOOK: Record<
  SubscriptionPlanType,
  { cta: DoodleTone; rotate: number }
> = {
  [SubscriptionPlan.FREE]: { cta: "green", rotate: -1 },
  [SubscriptionPlan.PRO]: { cta: "red", rotate: 0.6 },
  [SubscriptionPlan.PRO_PLUS]: { cta: "blue", rotate: 1.2 },
};

function PlanFeature({ children, ...props }: React.ComponentProps<"li">) {
  return (
    <li className="flex items-start gap-2" {...props}>
      <span aria-hidden="true" className="mt-px text-crayon-green-text">
        ✓
      </span>
      <span>{children}</span>
    </li>
  );
}

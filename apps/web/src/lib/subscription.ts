import {
  getEffectiveSubscriptionPlan,
  normalizeSubscriptionPlan,
  normalizeSubscriptionStatus,
  SUBSCRIPTION_PLAN_FEATURES,
  SubscriptionCycle,
  SubscriptionPlan,
  type SubscriptionPlanType,
} from "@papergenerals/common";

export type SubscriptionSnapshot = {
  plan?: string | null;
  status?: string | null;
  cycle?: string | null;
  periodEnd?: string | Date | null;
  updatedAt?: string | Date | null;
};

export const BILLING_CYCLE_OPTIONS = [
  { id: SubscriptionCycle.MONTHLY, label: "按月" },
  { id: SubscriptionCycle.YEARLY, label: "按年" },
] as const;

export type BillingCycleId = (typeof BILLING_CYCLE_OPTIONS)[number]["id"];

export const PLAN_CARD_DEFINITIONS: Record<
  SubscriptionPlanType,
  {
    id: string;
    description: string;
    features: string[];
  }
> = {
  [SubscriptionPlan.FREE]: {
    id: "free",
    description: "免费和朋友对弈，还能画几套自己的棋子。",
    features: ["与好友无限对局", "胜 / 负 / 和战绩记录"],
  },
  [SubscriptionPlan.PRO]: {
    id: "pro",
    description: "给想攒一大套棋子的涂鸦爱好者。",
    features: ["包含免费版全部功能", "支持者徽章"],
  },
  [SubscriptionPlan.PRO_PLUS]: {
    id: "pro_plus",
    description: "给棋社和铁杆棋迷。",
    features: ["包含 Pro 全部功能", "抢先体验新棋盘"],
  },
};

/** e.g. "AI 润色 5 次/天", "AI 润色 60 次/天 · 精绘". */
export function getAiQuotaLabel(plan: SubscriptionPlanType): string {
  const f = SUBSCRIPTION_PLAN_FEATURES[plan];
  return `AI 润色 ${f.aiPolishPerDay.toLocaleString("zh-CN")} 次/天${f.aiFineQuality ? " · 精绘" : ""}`;
}

const STATUS_LABELS: Record<string, string> = {
  FREE: "免费",
  ACTIVE: "生效中",
  TRIALING: "试用中",
  PAST_DUE: "待续费",
  CANCELED: "已取消",
};

export function getPlanLabel(plan?: string | null): string {
  return SUBSCRIPTION_PLAN_FEATURES[normalizeSubscriptionPlan(plan)].label;
}

export function getSubscriptionStatusLabel(status?: string | null): string {
  const normalizedStatus = normalizeSubscriptionStatus(status);
  return STATUS_LABELS[normalizedStatus] ?? normalizedStatus;
}

export function getSubscriptionStatusVariant(
  status?: string | null
): "default" | "secondary" | "destructive" | "outline" {
  const normalizedStatus = normalizeSubscriptionStatus(status);
  if (normalizedStatus === "ACTIVE") return "default";
  if (normalizedStatus === "TRIALING") return "secondary";
  if (normalizedStatus === "PAST_DUE") return "destructive";
  if (normalizedStatus === "CANCELED") return "outline";
  return "secondary";
}

export function getBillingCycleLabel(cycle?: string | null): string {
  if (cycle === SubscriptionCycle.MONTHLY) return "按月";
  if (cycle === SubscriptionCycle.YEARLY) return "按年";
  return "—";
}

export function getCheckoutSlug(
  plan: SubscriptionPlanType,
  cycle: BillingCycleId
) {
  if (plan === SubscriptionPlan.PRO) {
    return cycle === SubscriptionCycle.YEARLY ? "pro-yearly" : "pro-monthly";
  }
  if (plan === SubscriptionPlan.PRO_PLUS) {
    return cycle === SubscriptionCycle.YEARLY
      ? "pro-plus-yearly"
      : "pro-plus-monthly";
  }
  return null;
}

export function getEffectivePlan(snapshot?: SubscriptionSnapshot | null) {
  return getEffectiveSubscriptionPlan({
    plan: snapshot?.plan,
    status: snapshot?.status,
  });
}

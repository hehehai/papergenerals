export const SubscriptionPlan = {
  FREE: "FREE",
  PRO: "PRO",
  PRO_PLUS: "PRO_PLUS",
} as const;

export type SubscriptionPlanType =
  (typeof SubscriptionPlan)[keyof typeof SubscriptionPlan];

export const SubscriptionCycle = {
  MONTHLY: "monthly",
  YEARLY: "yearly",
} as const;

export type SubscriptionCycleType =
  (typeof SubscriptionCycle)[keyof typeof SubscriptionCycle];

export const SubscriptionStatus = {
  FREE: "FREE",
  ACTIVE: "ACTIVE",
  TRIALING: "TRIALING",
  PAST_DUE: "PAST_DUE",
  CANCELED: "CANCELED",
} as const;

export type SubscriptionStatusType =
  (typeof SubscriptionStatus)[keyof typeof SubscriptionStatus];

// Placeholder limits — tune once the piece workshop ships.
export const SUBSCRIPTION_PLAN_FEATURES: Record<
  SubscriptionPlanType,
  {
    label: string;
    /** Max custom piece sets a user can keep in the workshop. */
    maxPieceSets: number;
    /** AI line-art polishes per user per day (Beijing time; same for every plan). */
    aiPolishPerDay: number;
    /** Unused since the switch to doubao (one quality only); kept for the billing pages. */
    aiFineQuality: boolean;
  }
> = {
  [SubscriptionPlan.FREE]: {
    label: "免费版",
    maxPieceSets: 3,
    aiPolishPerDay: 3,
    aiFineQuality: false,
  },
  [SubscriptionPlan.PRO]: {
    label: "Pro",
    maxPieceSets: 50,
    aiPolishPerDay: 3,
    aiFineQuality: false,
  },
  [SubscriptionPlan.PRO_PLUS]: {
    label: "Pro+",
    maxPieceSets: 500,
    aiPolishPerDay: 3,
    aiFineQuality: false,
  },
};

export function normalizeSubscriptionPlan(
  plan?: string | null
): SubscriptionPlanType {
  if (plan === SubscriptionPlan.PRO || plan === SubscriptionPlan.PRO_PLUS) {
    return plan;
  }
  return SubscriptionPlan.FREE;
}

export function normalizeSubscriptionStatus(
  status?: string | null
): SubscriptionStatusType {
  const upper = status?.toUpperCase();
  if (!upper) {
    return SubscriptionStatus.FREE;
  }

  if (upper === SubscriptionStatus.ACTIVE) {
    return SubscriptionStatus.ACTIVE;
  }

  if (upper === SubscriptionStatus.TRIALING) {
    return SubscriptionStatus.TRIALING;
  }

  if (upper === SubscriptionStatus.PAST_DUE) {
    return SubscriptionStatus.PAST_DUE;
  }

  if (upper === SubscriptionStatus.CANCELED) {
    return SubscriptionStatus.CANCELED;
  }

  if (upper === SubscriptionStatus.FREE) {
    return SubscriptionStatus.FREE;
  }

  return SubscriptionStatus.FREE;
}

export function isSubscriptionEntitled(status?: string | null): boolean {
  const normalizedStatus = normalizeSubscriptionStatus(status);
  return (
    normalizedStatus === SubscriptionStatus.ACTIVE ||
    normalizedStatus === SubscriptionStatus.TRIALING
  );
}

export function getEffectiveSubscriptionPlan(input: {
  plan?: string | null;
  status?: string | null;
}): SubscriptionPlanType {
  if (!isSubscriptionEntitled(input.status)) {
    return SubscriptionPlan.FREE;
  }
  return normalizeSubscriptionPlan(input.plan);
}

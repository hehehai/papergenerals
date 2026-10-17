import { normalizeSubscriptionStatus } from "@papergenerals/common";
import { DoodleBadge, type DoodleTone } from "@/components/doodle";
import { getSubscriptionStatusLabel } from "@/lib/subscription";

const STATUS_TONES: Record<string, DoodleTone> = {
  ACTIVE: "green",
  TRIALING: "blue",
  PAST_DUE: "red",
  CANCELED: "ghost",
  FREE: "plain",
};

/**
 * Subscription status as a hand-inked tag, for the notebook pages (prices,
 * account). The admin panel keeps the shadcn SubscriptionStatusBadge.
 */
export function SubscriptionStatusDoodleBadge({
  status,
  rotate = -2,
}: {
  status?: string | null;
  rotate?: number;
}) {
  const normalized = normalizeSubscriptionStatus(status);
  return (
    <DoodleBadge rotate={rotate} tone={STATUS_TONES[normalized] ?? "plain"}>
      {getSubscriptionStatusLabel(status)}
    </DoodleBadge>
  );
}

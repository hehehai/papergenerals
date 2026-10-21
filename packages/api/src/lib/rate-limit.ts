import { allowRateLimit } from "@papergenerals/common/rate-limit";

/** Workers Rate Limiting bindings declared in apps/web/wrangler.toml. */
export type RateLimitBinding =
  | "RL_AI"
  | "RL_ROOM"
  | "RL_WORKSHOP"
  /** Also the home page's 「我的对局」 (`mine:<ip>` keys, G1). */
  | "RL_LIVE_IP";

/**
 * True if the action may proceed (fails open; per-location counters — see
 * @papergenerals/common rate-limit.ts).
 */
export function allowRate(
  binding: RateLimitBinding,
  key: string
): Promise<boolean> {
  return allowRateLimit(binding, key);
}

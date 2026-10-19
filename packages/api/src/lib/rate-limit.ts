import { getRuntimeEnv } from "@papergenerals/common/runtime-env";

/** Workers Rate Limiting bindings declared in apps/web/wrangler.toml. */
export type RateLimitBinding = "RL_AI" | "RL_ROOM" | "RL_WORKSHOP";

interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

/**
 * True if the action may proceed. Fails open: without the binding (other
 * platforms, old configs) or if the limiter errors, the request is allowed.
 * Counters are per Cloudflare location and eventually consistent — a guard
 * against bursts and scripts, not exact accounting.
 */
export async function allowRate(
  binding: RateLimitBinding,
  key: string
): Promise<boolean> {
  const limiter = getRuntimeEnv()[binding] as RateLimiter | undefined;
  if (!limiter || typeof limiter.limit !== "function") return true;
  try {
    const { success } = await limiter.limit({ key });
    return success;
  } catch (error) {
    console.warn(`[rate-limit] ${binding} failed, allowing`, error);
    return true;
  }
}

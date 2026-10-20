import { getRuntimeEnv } from "./runtime-env";

interface RateLimiter {
  limit(options: { key: string }): Promise<{ success: boolean }>;
}

/**
 * Workers Rate Limiting binding `binding` (apps/web/wrangler.toml): true if
 * the action may proceed. Fails open: without the binding (other platforms,
 * old configs) or if the limiter errors, the request is allowed. Counters
 * are per Cloudflare location and eventually consistent — a guard against
 * bursts and scripts, not exact accounting (that's @papergenerals/db usage.ts).
 */
export async function allowRateLimit(
  binding: string,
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

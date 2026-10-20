/**
 * Workers Rate Limiting bindings of the room endpoints (wrangler.toml):
 * RL_JOIN (per person) and RL_JOIN_IP (per IP) for WebSocket joins,
 * RL_POLL_IP for compatibility-mode polls, RL_LIVE_IP for the 「正在对局」
 * list. Counters are per Cloudflare
 * location and eventually consistent — a guard against bursts and scripts.
 * Fails open: without the binding, or when it errors, the request goes on.
 */
type Binding = "RL_JOIN" | "RL_JOIN_IP" | "RL_POLL_IP" | "RL_LIVE_IP";

export async function allowRate(env: Env, binding: Binding, key: string) {
  const limiter = (env as Partial<Env>)[binding];
  if (!limiter || typeof limiter.limit !== "function") return true;
  try {
    return (await limiter.limit({ key })).success;
  } catch (error) {
    console.warn(`[rate-limit] ${binding} failed, allowing`, error);
    return true;
  }
}

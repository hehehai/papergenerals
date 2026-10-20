/**
 * Limits on emails and on guessing (docs/部署指南.md「限额与限流」):
 *
 * - Every endpoint that sends an email is counted in D1 before it runs
 *   (EMAIL_LIMITS): one email per address per 60 s, 10 per address per day,
 *   20 per IP per hour, and a site-wide daily cap (logged as an alarm).
 *   Refused with 429 and a code the web app translates (lib/auth-errors.ts),
 *   plus `retryAfter` in seconds for a countdown.
 * - Endpoints that check a password or a code get a per-IP burst guard
 *   (Workers Rate Limiting binding RL_AUTH; per Cloudflare location).
 *
 * These replace Better Auth's own rate limiter, which is switched off in
 * index.ts: its default memory store counts per Worker isolate (there are
 * many, and they come and go), and its database store would add D1 reads
 * and writes to every auth request, page loads' session checks included.
 * Turnstile (captcha.ts) still guards sign-up / sign-in / sending; a code
 * allows 3 tries (email-otp plugin).
 */
import { EMAIL_LIMITS } from "@papergenerals/common";
import { allowRateLimit } from "@papergenerals/common/rate-limit";
import { createDb } from "@papergenerals/db";
import {
  consumeUsage,
  hashSubject,
  ipSubject,
  type UsageRule,
} from "@papergenerals/db/usage";
import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";

type Body = Record<string, unknown> | undefined;
const str = (value: unknown) =>
  typeof value === "string" && value.trim() ? value : undefined;

/**
 * Endpoints that send an email → the address it goes to (from the request;
 * undefined: only the IP and site limits apply). Counted whether or not an
 * email actually goes out (e.g. a reset for an unknown address), so the
 * answers look the same either way.
 */
export const EMAIL_ENDPOINTS: Record<
  string,
  (body: Body) => string | undefined
> = {
  "/sign-up/email": (b) => str(b?.email),
  "/sign-in/magic-link": (b) => str(b?.email),
  "/email-otp/send-verification-otp": (b) => str(b?.email),
  "/email-otp/request-password-reset": (b) => str(b?.email),
  "/forget-password/email-otp": (b) => str(b?.email),
  "/request-password-reset": (b) => str(b?.email),
  "/send-verification-email": (b) => str(b?.email),
  "/change-email": (b) => str(b?.newEmail),
  "/email-otp/request-email-change": (b) => str(b?.newEmail),
};

/** Endpoints that check a password or a code (burst guard per IP). */
export const GUESS_ENDPOINTS = [
  "/sign-in/email",
  "/sign-in/email-otp",
  "/email-otp/verify-email",
  "/email-otp/check-verification-otp",
  "/email-otp/reset-password",
  "/reset-password",
  "/change-password",
  "/magic-link/verify",
  "/verify-email",
];

export type EmailLimitCode =
  | "EMAIL_COOLDOWN"
  | "EMAIL_DAILY_LIMIT"
  | "EMAIL_IP_LIMIT"
  | "EMAIL_SITE_LIMIT";

const MESSAGES: Record<EmailLimitCode, string> = {
  EMAIL_COOLDOWN: "发得太频繁了，过一会儿再试",
  EMAIL_DAILY_LIMIT: "今天给这个邮箱发的信太多了，明天再试吧",
  EMAIL_IP_LIMIT: "发得太频繁了，过一会儿再试",
  EMAIL_SITE_LIMIT: "今天的邮件发完啦，明天再试，或者用第三方账号登录",
};

/** The D1 counters one email draws from. */
export async function emailRules(
  address: string | undefined,
  ip: string
): Promise<UsageRule<EmailLimitCode>[]> {
  const rules: UsageRule<EmailLimitCode>[] = [];
  if (address) {
    const to = await hashSubject(`email:${address.trim().toLowerCase()}`);
    rules.push(
      {
        key: `email:to:${to}`,
        period: { seconds: EMAIL_LIMITS.addressCooldownSec },
        maxCount: 1,
        tag: "EMAIL_COOLDOWN",
      },
      {
        key: `email:to:${to}`,
        period: "day",
        maxCount: EMAIL_LIMITS.addressDaily,
        tag: "EMAIL_DAILY_LIMIT",
      }
    );
  }
  rules.push(
    {
      key: `email:ip:${await hashSubject(`ip:${ipSubject(ip)}`)}`,
      period: "hour",
      maxCount: EMAIL_LIMITS.ipHourly,
      tag: "EMAIL_IP_LIMIT",
    },
    {
      key: "email:site",
      period: "day",
      maxCount: EMAIL_LIMITS.siteDaily,
      tag: "EMAIL_SITE_LIMIT",
    }
  );
  return rules;
}

export function emailLimitError(code: EmailLimitCode, retryAfter: number) {
  return new APIError(
    "TOO_MANY_REQUESTS",
    { code, message: MESSAGES[code], retryAfter },
    { "Retry-After": String(retryAfter) }
  );
}

/** Visitor IP as Cloudflare gives it ("local" in development). */
function ipOf(headers: Headers | undefined | null) {
  return (
    headers?.get("cf-connecting-ip") ??
    headers?.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "local"
  );
}

/** Per-IP burst guard on password / code checks (RL_AUTH binding). */
export async function allowGuess(headers: Headers | undefined | null) {
  return allowRateLimit("RL_AUTH", `auth:${ipSubject(ipOf(headers))}`);
}

export function guessLimitError() {
  return new APIError(
    "TOO_MANY_REQUESTS",
    {
      code: "AUTH_RATE_LIMITED",
      message: "试得太多了，歇一分钟再来吧",
      retryAfter: 60,
    },
    { "Retry-After": "60" }
  );
}

export function createSendLimitsPlugin() {
  return {
    id: "send-limits",
    hooks: {
      before: [
        {
          matcher: (ctx) => !!ctx.path && ctx.path in EMAIL_ENDPOINTS,
          handler: createAuthMiddleware(async (ctx) => {
            const address = EMAIL_ENDPOINTS[ctx.path]!(ctx.body as Body);
            const ip = ipOf(ctx.headers ?? ctx.request?.headers);
            const rules = await emailRules(address, ip);
            const result = await consumeUsage(createDb(), rules);
            if (result.ok) return;
            if (result.tag === "EMAIL_SITE_LIMIT")
              console.error(
                `[email] ALERT site-wide daily email cap reached (${EMAIL_LIMITS.siteDaily}); refusing until tomorrow`
              );
            else console.warn(`[email] ${result.tag} on ${ctx.path}`);
            throw emailLimitError(result.tag, result.retryAfter);
          }),
        },
        {
          matcher: (ctx) => !!ctx.path && GUESS_ENDPOINTS.includes(ctx.path),
          handler: createAuthMiddleware(async (ctx) => {
            if (!(await allowGuess(ctx.headers ?? ctx.request?.headers)))
              throw guessLimitError();
          }),
        },
      ],
    },
  } satisfies BetterAuthPlugin;
}

import { getEnvValue, isDevelopment } from "@papergenerals/common/runtime-env";
import { captcha } from "better-auth/plugins";

/**
 * Cloudflare's documented always-pass Turnstile test secret. Used only when
 * running in development without TURNSTILE_SECRET_KEY, so local dev and
 * automated tests keep working (it accepts only the test site key's dummy
 * token `XXXX.DUMMY.TOKEN.XXXX`).
 * https://developers.cloudflare.com/turnstile/troubleshooting/testing/
 */
export const TURNSTILE_TEST_SECRET_KEY = "1x0000000000000000000000000000000AA";

/**
 * The widget action every auth form renders with (apps/web
 * `useTurnstile`). A token solved for another site or action is refused.
 */
export const TURNSTILE_ACTION = "login";

/**
 * Endpoints that need a Turnstile token in `x-captcha-response`: everything
 * that sends an email or checks a password or code. Replaces the plugin's
 * defaults, so every abusable endpoint is listed.
 *
 * Not listed: `/sign-in/social` (only returns the provider's URL; Google /
 * GitHub run their own bot checks, and the home page's sign-in buttons would
 * otherwise have to load Turnstile on every visit), `/email-otp/reset-password`
 * (reached from the emailed link; the code allows 3 attempts) and endpoints
 * that need a session (`/change-email`, …).
 *
 * Password sign-in in the web app goes through a server function that calls
 * `auth.api.signInEmail` directly, which skips this plugin (it hooks HTTP
 * requests only), so that function checks the token with `verifyTurnstile`.
 */
export const CAPTCHA_ENDPOINTS = [
  "/sign-up/email",
  "/sign-in/email",
  "/sign-in/magic-link",
  "/sign-in/email-otp",
  "/email-otp/send-verification-otp",
  "/email-otp/request-password-reset",
  "/forget-password/email-otp",
  "/request-password-reset",
  "/send-verification-email",
];

export function getTurnstileSecretKey() {
  return (
    getEnvValue("TURNSTILE_SECRET_KEY") ||
    (isDevelopment() ? TURNSTILE_TEST_SECRET_KEY : "")
  );
}

/** The test secret's answers carry no action, so only real keys check it. */
function expectedActionFor(secretKey: string) {
  return secretKey === TURNSTILE_TEST_SECRET_KEY ? undefined : TURNSTILE_ACTION;
}

/**
 * Turnstile on sign-up, sign-in and every email-sending endpoint (Better Auth
 * captcha plugin; clients send the token in the `x-captcha-response`
 * header). Disabled when no secret is configured, so a deploy without
 * Turnstile still works.
 */
export function createCaptchaPlugin() {
  const secretKey = getTurnstileSecretKey();
  if (!secretKey) {
    console.warn(
      "[auth] TURNSTILE_SECRET_KEY is not set: sign-up and sign-in are not protected by Turnstile"
    );
    return null;
  }
  return captcha({
    provider: "cloudflare-turnstile",
    secretKey,
    endpoints: CAPTCHA_ENDPOINTS,
    expectedAction: expectedActionFor(secretKey),
  });
}

export type TurnstileCheck =
  | { ok: true }
  | {
      ok: false;
      /** Same codes as the captcha plugin, so clients map them the same. */
      code: "MISSING_RESPONSE" | "VERIFICATION_FAILED" | "UNKNOWN_ERROR";
      status: number;
    };

interface SiteVerifyResult {
  success: boolean;
  action?: string;
  "error-codes"?: string[];
}

/**
 * Checks a Turnstile token outside Better Auth's HTTP handler (for
 * `auth.api.*` calls made by server functions). Same rules as the plugin:
 * passes when Turnstile is off, fails closed when siteverify is unreachable.
 */
export async function verifyTurnstile(
  token: string | null | undefined,
  remoteIp?: string | null,
  fetcher: typeof fetch = fetch
): Promise<TurnstileCheck> {
  const secretKey = getTurnstileSecretKey();
  if (!secretKey) return { ok: true };
  if (!token) return { ok: false, code: "MISSING_RESPONSE", status: 400 };
  try {
    const res = await fetcher(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: secretKey,
          response: token,
          ...(remoteIp ? { remoteip: remoteIp } : {}),
        }),
        signal: AbortSignal.timeout(10_000),
      }
    );
    if (!res.ok) throw new Error(`siteverify ${res.status}`);
    const data = (await res.json()) as SiteVerifyResult;
    const action = expectedActionFor(secretKey);
    if (!data.success || (action && data.action !== action)) {
      console.warn("[auth] Turnstile verification failed", {
        errorCodes: data["error-codes"] ?? [],
        action: data.action,
      });
      return { ok: false, code: "VERIFICATION_FAILED", status: 403 };
    }
    return { ok: true };
  } catch (error) {
    console.error("[auth] Turnstile siteverify unreachable", error);
    return { ok: false, code: "UNKNOWN_ERROR", status: 500 };
  }
}

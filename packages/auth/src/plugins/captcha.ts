import { getEnvValue, isDevelopment } from "@papergenerals/common/runtime-env";
import { captcha } from "better-auth/plugins";

/**
 * Cloudflare's documented always-pass Turnstile test secret. Used only when
 * running in development without TURNSTILE_SECRET_KEY, so local dev and
 * automated tests keep working (it accepts only the test site key's dummy
 * token). https://developers.cloudflare.com/turnstile/troubleshooting/testing/
 */
export const TURNSTILE_TEST_SECRET_KEY = "1x0000000000000000000000000000000AA";

export function getTurnstileSecretKey() {
  return (
    getEnvValue("TURNSTILE_SECRET_KEY") ||
    (isDevelopment() ? TURNSTILE_TEST_SECRET_KEY : "")
  );
}

/**
 * Turnstile on email sign-up only (Better Auth captcha plugin; the client
 * sends the token in the `x-captcha-response` header). Disabled when no
 * secret is configured, so a deploy without Turnstile still works.
 */
export function createCaptchaPlugin() {
  const secretKey = getTurnstileSecretKey();
  if (!secretKey) {
    console.warn(
      "[auth] TURNSTILE_SECRET_KEY is not set: email sign-up is not protected by Turnstile"
    );
    return null;
  }
  return captcha({
    provider: "cloudflare-turnstile",
    secretKey,
    endpoints: ["/sign-up/email"],
  });
}

import { UserRole } from "@papergenerals/common";
import { admin } from "better-auth/plugins";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { createBillingGatePlugin } from "./billing-gate";
import { createCaptchaPlugin } from "./captcha";
import { createEmailOtpPlugin } from "./email-otp";
import { createMagicLinkPlugin } from "./magic-link";
import { createPolarPlugin } from "./polar";
import { createSendLimitsPlugin } from "./send-limits";

export function createAuthPlugins() {
  const captcha = createCaptchaPlugin();
  return [
    createEmailOtpPlugin(),
    createMagicLinkPlugin(),
    // Email send limits (D1) and the per-IP guard on password / code checks.
    createSendLimitsPlugin(),
    createPolarPlugin(),
    // Refuses checkout / customer portal while site.billingEnabled is false.
    createBillingGatePlugin(),
    admin({
      defaultRole: UserRole.USER,
      adminRoles: [UserRole.ADMIN],
      bannedUserMessage: "你的账号已被封禁，如有疑问请联系我们。",
    }),
    // Turnstile on sign-up / sign-in / email sending (when a secret is set).
    ...(captcha ? [captcha] : []),
    // Must be last plugin
    tanstackStartCookies(),
  ];
}

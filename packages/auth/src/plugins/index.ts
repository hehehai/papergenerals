import { UserRole } from "@papergenerals/common";
import { admin } from "better-auth/plugins";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { createEmailOtpPlugin } from "./email-otp";
import { createMagicLinkPlugin } from "./magic-link";
import { createPolarPlugin } from "./polar";

export function createAuthPlugins() {
  return [
    createEmailOtpPlugin(),
    createMagicLinkPlugin(),
    createPolarPlugin(),
    admin({
      defaultRole: UserRole.USER,
      adminRoles: [UserRole.ADMIN],
      bannedUserMessage: "你的账号已被封禁，如有疑问请联系我们。",
    }),
    // Must be last plugin
    tanstackStartCookies(),
  ];
}

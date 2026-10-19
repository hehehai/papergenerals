import type { Auth } from "@papergenerals/auth";
import { polarClient } from "@polar-sh/better-auth/client";
import {
  adminClient,
  emailOTPClient,
  inferAdditionalFields,
  magicLinkClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  fetchOptions: {
    // Account emails (codes, links) go out in the page's language
    // (packages/auth src/locale.ts).
    onRequest(context) {
      if (typeof document !== "undefined")
        context.headers.set(
          "x-pg-locale",
          document.documentElement.lang.startsWith("en") ? "en" : "zh"
        );
      return context;
    },
  },
  plugins: [
    emailOTPClient(),
    magicLinkClient(),
    adminClient(),
    polarClient(),
    inferAdditionalFields<Auth>(),
  ],
});

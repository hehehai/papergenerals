import type { Auth } from "@papergenerals/auth";
import {
  adminClient,
  emailOTPClient,
  inferAdditionalFields,
  InferServerPlugin,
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
          document.documentElement.lang.startsWith("zh") ? "zh" : "en"
        );
      return context;
    },
  },
  plugins: [
    emailOTPClient(),
    magicLinkClient(),
    adminClient(),
    // Checkout and customer calls use Better Auth's server endpoints. The
    // Polar client adds only checkoutEmbed (an iframe SDK we don't use).
    InferServerPlugin<Auth, "polar">(),
    inferAdditionalFields<Auth>(),
  ],
});

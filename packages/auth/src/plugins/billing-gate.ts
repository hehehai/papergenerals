import { site } from "@papergenerals/common";
import type { BetterAuthPlugin } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";

/** Better Auth paths of the Polar checkout and customer-portal plugins. */
const BILLING_PATH = /^\/(checkout|customer)(\/|$)/;

/**
 * While paid plans are hidden (site.billingEnabled is false), refuse the
 * Polar checkout and customer-portal endpoints with a friendly message
 * instead of opening Polar. The Polar webhook (`/polar/webhooks`) is left
 * alone so subscription snapshots stay in sync if anything still arrives.
 */
export function createBillingGatePlugin() {
  return {
    id: "billing-gate",
    hooks: {
      before: [
        {
          matcher: (ctx) =>
            !site.billingEnabled && BILLING_PATH.test(ctx.path ?? ""),
          handler: createAuthMiddleware(async () => {
            throw new APIError("FORBIDDEN", {
              code: "BILLING_DISABLED",
              message: "付费功能暂未开放",
            });
          }),
        },
      ],
    },
  } satisfies BetterAuthPlugin;
}

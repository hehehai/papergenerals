import { site } from "@papergenerals/common";
import { isDevelopment } from "@papergenerals/common/runtime-env";
import { createDb } from "@papergenerals/db";
import { user } from "@papergenerals/db/schema/auth";
import { magicLink } from "better-auth/plugins/magic-link";
import { eq } from "drizzle-orm";
import { getAppBaseUrl } from "../env";

export function createMagicLinkPlugin() {
  return magicLink({
    async sendMagicLink({ email, url }) {
      try {
        const db = createDb();
        const existingUser = await db.query.user.findFirst({
          where: eq(user.email, email),
          columns: { name: true },
        });

        // Only send magic link if user exists (silent return to prevent email enumeration)
        if (!existingUser) {
          return;
        }

        const [name = email] = email.split("@");

        if (isDevelopment()) {
          console.info("sendMagicLink", { email, url });
        }

        // Lazy load email dependencies to reduce initial bundle size
        const { sendEmail } = await import("@papergenerals/email");
        const { MagicLinkEmail } =
          await import("@papergenerals/email/templates/auth");

        await sendEmail({
          to: email,
          subject: `${site.name} | Sign In`,
          renderData: MagicLinkEmail({
            name: existingUser?.name || name,
            verifyUrl: url,
            baseUrl: getAppBaseUrl(),
          }),
        });
      } catch (err) {
        console.error("[Email] Error sending magic link:", err);
        throw new Error("Error sending magic link email");
      }
    },
    expiresIn: 600, // 10 minutes
  });
}

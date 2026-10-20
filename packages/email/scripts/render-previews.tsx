/**
 * Render every account email in both languages to HTML files (to look at
 * them in a browser / take screenshots):
 *
 *   pnpm --filter @papergenerals/email previews <out-dir>
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { render } from "@react-email/render";
import {
  EMAIL_TEXT,
  type EmailLocale,
  MagicLinkEmail,
  ResetPasswordEmail,
  VerificationEmail,
} from "../src/templates/auth";

const out = process.argv[2] ?? "email-previews";
mkdirSync(out, { recursive: true });
// BASE_URL=http://localhost:3020 shows the logo from a running dev server.
const baseUrl = process.env.BASE_URL ?? "https://papergenerals.com";

for (const locale of ["zh", "en"] as EmailLocale[]) {
  const name = EMAIL_TEXT[locale].previewName;
  const pre = locale === "en" ? "/en" : "";
  const emails = {
    verification: VerificationEmail({
      name,
      verifyCode: "482913",
      verifyUrl: `${baseUrl}${pre}/verify-email?email=ada%40example.com&token=482913`,
      baseUrl,
      locale,
    }),
    "reset-password": ResetPasswordEmail({
      name,
      verifyCode: "482913",
      verifyUrl: `${baseUrl}${pre}/reset-password?email=ada%40example.com&token=482913`,
      baseUrl,
      locale,
    }),
    "magic-link": MagicLinkEmail({
      name,
      verifyUrl: `${baseUrl}/api/auth/magic-link/verify?token=xxxx`,
      baseUrl,
      locale,
    }),
    "magic-link-new": MagicLinkEmail({
      name,
      verifyUrl: `${baseUrl}/api/auth/magic-link/verify?token=xxxx`,
      baseUrl,
      newUser: true,
      locale,
    }),
    "verify-link": VerificationEmail({
      name,
      verifyUrl: `${baseUrl}/api/auth/verify-email?token=eyJhbGciOiJIUzI1NiJ9.xxxx&callbackURL=${pre || "/"}`,
      baseUrl,
      locale,
    }),
  };
  for (const [key, el] of Object.entries(emails)) {
    const file = join(out, `${key}-${locale}.html`);
    writeFileSync(file, await render(el));
    console.log(file);
  }
}

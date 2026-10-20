import { site } from "@papergenerals/common";
import {
  getEnvValue,
  getRuntimeEnv,
  isDevelopment,
} from "@papergenerals/common/runtime-env";
import type { JSXElementConstructor, ReactElement } from "react";

/**
 * Mail goes out through Cloudflare Email Service: the Worker's `send_email`
 * binding `EMAIL` (wrangler.toml), sender address `EMAIL_FROM` (a mailbox on
 * the domain onboarded under Email Service → Email Sending, e.g.
 * noreply@mail.papergenerals.com). See docs/部署指南.md §4.5.2.
 *
 * Local development has no binding: the mail is skipped and logged (the
 * verification code is printed by the auth plugin anyway).
 */

interface EmailAddress {
  email: string;
  name?: string;
}

/** The part of Cloudflare's `SendEmail` binding we use. */
interface EmailBinding {
  send(message: {
    to: string | EmailAddress | (string | EmailAddress)[];
    from: string | EmailAddress;
    subject: string;
    html?: string;
    text?: string;
  }): Promise<{ messageId: string }>;
}

const DEFAULT_FROM = "noreply@mail.papergenerals.com";

function emailBinding(): EmailBinding | null {
  const binding = getRuntimeEnv().EMAIL as EmailBinding | undefined;
  return binding && typeof binding.send === "function" ? binding : null;
}

interface SendEmailOptions {
  to: string | string[];
  subject: string;
  renderData: ReactElement<any, string | JSXElementConstructor<any>>;
  renderOptions?: import("@react-email/render").Options;
  /** Sender name (default: the site name, English first). */
  fromName?: string;
}

export async function sendEmail({
  to,
  subject,
  renderData,
  renderOptions,
  fromName = site.name,
}: SendEmailOptions): Promise<{ messageId: string | null }> {
  const email = emailBinding();
  if (!email) {
    if (isDevelopment()) {
      console.info("[Email] no EMAIL binding (local dev), not sent:", {
        to,
        subject,
      });
      return { messageId: null };
    }
    throw new Error("EMAIL (send_email) binding is not set");
  }
  try {
    const { render } = await import("@react-email/render");
    const [html, text] = await Promise.all([
      render(renderData, renderOptions),
      render(renderData, { ...renderOptions, plainText: true }),
    ]);
    const result = await email.send({
      to,
      from: {
        email: getEnvValue("EMAIL_FROM") || DEFAULT_FROM,
        name: fromName,
      },
      subject,
      html,
      text,
    });
    return { messageId: result.messageId };
  } catch (err) {
    const code = (err as { code?: string }).code;
    console.error("[Email] Error sending:", code ?? "", err);
    throw err;
  }
}

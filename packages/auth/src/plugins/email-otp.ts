import { site } from "@papergenerals/common";
import { isDevelopment } from "@papergenerals/common/runtime-env";
import { createDb } from "@papergenerals/db";
import { user } from "@papergenerals/db/schema/auth";
import { emailOTP } from "better-auth/plugins/email-otp";
import { eq } from "drizzle-orm";
import { getAppBaseUrl } from "../env";

export function createEmailOtpPlugin() {
  return emailOTP({
    async sendVerificationOTP({ email, otp, type }) {
      try {
        const db = createDb();

        // Check if user exists
        const existingUser = await db.query.user.findFirst({
          where: eq(user.email, email),
          columns: { emailVerified: true, name: true },
        });

        // For new users, verify email MX records (lazy load to reduce bundle size)
        if (!existingUser) {
          const { verifyEmail } = await import("@devmehq/email-validator-js");
          const { validFormat, validMx } = await verifyEmail({
            emailAddress: email,
            verifyMx: true,
            timeout: 10_000,
          });

          if (!(validFormat && validMx)) {
            throw new Error("邮箱地址无效");
          }
        }

        const isPasswordReset = type === "forget-password";
        const [name = email] = email.split("@");
        const userName = existingUser?.name || name;

        if (isDevelopment()) {
          console.info("sendVerificationOTP", {
            email,
            otp,
            type,
          });
        }

        // Lazy load email dependencies to reduce initial bundle size
        const { sendEmail } = await import("@papergenerals/email");
        const { ResetPasswordEmail, VerificationEmail } =
          await import("@papergenerals/email/templates/auth");

        if (isPasswordReset) {
          // Password reset email
          const verifyUrl = `${getAppBaseUrl()}/reset-password?email=${encodeURIComponent(email)}&token=${otp}`;

          await sendEmail({
            to: email,
            subject: `${site.nameZh}｜重置密码`,
            renderData: ResetPasswordEmail({
              name: userName,
              verifyUrl,
              verifyCode: otp,
              baseUrl: getAppBaseUrl(),
            }),
          });
        } else {
          // Verification email (sign-in, sign-up, email-verification)
          const sendTitle = existingUser ? "登录" : "注册";
          const verifyUrl = `${getAppBaseUrl()}/verify-email?email=${encodeURIComponent(email)}&token=${otp}`;

          await sendEmail({
            to: email,
            subject: `${site.nameZh}${sendTitle}｜验证你的邮箱`,
            renderData: VerificationEmail({
              name: userName,
              verifyUrl,
              verifyCode: otp,
              baseUrl: getAppBaseUrl(),
            }),
          });
        }
      } catch (err) {
        console.error("[Email] Error sending OTP:", err);
        throw new Error("验证邮件发送失败，请稍后再试");
      }
    },
    otpLength: 6,
    expiresIn: 600, // 10 minutes
    sendVerificationOnSignUp: true,
  });
}

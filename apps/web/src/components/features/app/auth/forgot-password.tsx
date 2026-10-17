import type { ResetPasswordEmailFormData } from "@papergenerals/common";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { DoodleButton } from "@/components/doodle";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage, getThrownErrorMessage } from "@/lib/auth-errors";
import { AuthCard, AuthLink, GuestLink, MailNote } from "./auth-card";
import { ForgotPasswordEmail } from "./forgot-password-email";

export const ForgotPassword = () => {
  const navigate = useNavigate();
  const [emailSent, setEmailSent] = useState(false);
  const [email, setEmail] = useState("");
  const [isPending, setIsPending] = useState(false);

  const handleEmailSubmit = async (data: ResetPasswordEmailFormData) => {
    setEmail(data.email);
    setIsPending(true);

    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email: data.email,
        type: "forget-password",
      });
      if (error) {
        toast.error(getAuthErrorMessage(error, "验证码发送失败，请稍后再试"));
      } else {
        setEmailSent(true);
        toast.success("验证码已发送到你的邮箱");
      }
    } catch (err) {
      toast.error(getThrownErrorMessage(err, "验证码发送失败，请稍后再试"));
    } finally {
      setIsPending(false);
    }
  };

  // Show email sent confirmation
  if (emailSent) {
    return (
      <AuthCard
        description={
          <>
            重置密码的验证码已发送至{" "}
            <strong className="font-medium text-ink">{email}</strong>
            ，请查收邮件并按提示重置密码。
          </>
        }
        footer={
          <p>
            想起密码了？<AuthLink to="/signin">去登录</AuthLink>
          </p>
        }
        title="查收邮件"
      >
        <MailNote />
        <div className="space-y-3">
          <DoodleButton
            block
            onClick={() =>
              navigate({ to: "/signin", search: { mode: "email-otp" } })
            }
            tone="red"
          >
            去登录
          </DoodleButton>
          <DoodleButton block onClick={() => setEmailSent(false)} tone="ghost">
            重新发送
          </DoodleButton>
        </div>
      </AuthCard>
    );
  }

  // Show email input form
  return (
    <AuthCard
      description="输入注册邮箱，我们会发一个验证码帮你重置密码。"
      footer={
        <p>
          想起密码了？<AuthLink to="/signin">去登录</AuthLink>
        </p>
      }
      title="忘记密码"
    >
      <ForgotPasswordEmail onSubmit={handleEmailSubmit}>
        <DoodleButton block loading={isPending} tone="red" type="submit">
          {isPending ? "发送中…" : "发送验证码"}
        </DoodleButton>
      </ForgotPasswordEmail>
      <GuestLink className="mt-6" />
    </AuthCard>
  );
};

import { useState } from "react";
import { toast } from "sonner";
import { DoodleButton } from "@/components/doodle";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage, getThrownErrorMessage } from "@/lib/auth-errors";
import { AuthCard, AuthLink, GuestLink, MailNote } from "./auth-card";

interface VerifyEmailInvalidProps {
  email?: string;
}

export const VerifyEmailInvalid = ({ email }: VerifyEmailInvalidProps) => {
  const [isPending, setIsPending] = useState(false);
  const [isResent, setIsResent] = useState(false);

  const handleResend = async () => {
    if (!email) return;

    setIsPending(true);
    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "email-verification",
      });
      if (error) {
        toast.error(getAuthErrorMessage(error, "验证邮件发送失败，请稍后再试"));
      } else {
        setIsResent(true);
        toast.success("验证邮件已发送");
      }
    } catch (err) {
      toast.error(getThrownErrorMessage(err, "验证邮件发送失败，请稍后再试"));
    } finally {
      setIsPending(false);
    }
  };

  if (isResent) {
    return (
      <AuthCard
        description={
          <>
            新的验证邮件已发送至{" "}
            <strong className="font-medium text-ink">{email}</strong>
            ，请查收。
          </>
        }
        footer={
          <p>
            已经验证过了？<AuthLink to="/signin">去登录</AuthLink>
          </p>
        }
        title="查收邮件"
      >
        <MailNote />
      </AuthCard>
    );
  }

  return (
    <AuthCard
      description="这个验证链接已失效，请重新获取。"
      footer={
        <p>
          已经验证过了？<AuthLink to="/signin">去登录</AuthLink>
        </p>
      }
      title="链接无效或已过期"
    >
      {email && (
        <DoodleButton
          block
          loading={isPending}
          onClick={handleResend}
          tone="red"
        >
          {isPending ? "发送中…" : "重新发送验证邮件"}
        </DoodleButton>
      )}
      <GuestLink className={email ? "mt-6" : undefined} />
    </AuthCard>
  );
};

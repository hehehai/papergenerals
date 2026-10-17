import type { ResetPasswordSetFormData } from "@papergenerals/common";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { DoodleButton } from "@/components/doodle";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage, getThrownErrorMessage } from "@/lib/auth-errors";
import { AuthCard, AuthLink, DoneNote } from "./auth-card";
import { ForgotPasswordSet } from "./forgot-password-set";

interface ResetPasswordFormProps {
  email: string;
  token: string;
}

export const ResetPasswordForm = ({ email, token }: ResetPasswordFormProps) => {
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isInvalid, setIsInvalid] = useState(false);

  const handleSubmit = async (data: ResetPasswordSetFormData) => {
    setIsPending(true);

    try {
      // Use emailOtp.resetPassword which validates OTP and resets password together
      const { error } = await authClient.emailOtp.resetPassword({
        email,
        otp: token,
        password: data.password,
      });

      if (error) {
        // Check if it's an invalid/expired OTP error
        if (error.code === "INVALID_OTP" || error.code === "OTP_EXPIRED") {
          setIsInvalid(true);
        } else {
          toast.error(getAuthErrorMessage(error, "重置密码失败，请稍后再试"));
        }
      } else {
        setIsSuccess(true);
        toast.success("密码已重置");
      }
    } catch (err) {
      toast.error(getThrownErrorMessage(err, "重置密码失败，请稍后再试"));
    } finally {
      setIsPending(false);
    }
  };

  // Invalid/expired token state
  if (isInvalid) {
    return (
      <AuthCard
        description="这个重置密码的链接已失效，请重新申请一个。"
        footer={
          <p>
            想起密码了？<AuthLink to="/signin">去登录</AuthLink>
          </p>
        }
        title="链接无效或已过期"
      >
        <DoodleButton
          block
          onClick={() => navigate({ to: "/forget-password" })}
          tone="red"
        >
          重新申请
        </DoodleButton>
      </AuthCard>
    );
  }

  // Success state
  if (isSuccess) {
    return (
      <AuthCard
        description="密码重置成功，现在可以用新密码登录了。"
        title="密码已重置"
      >
        <DoneNote>改好啦 ✓</DoneNote>
        <DoodleButton
          block
          onClick={() =>
            navigate({ to: "/signin", search: { mode: "password" } })
          }
          tone="green"
        >
          去登录
        </DoodleButton>
      </AuthCard>
    );
  }

  // Reset password form
  return (
    <AuthCard
      description={
        <>
          为 <strong className="font-medium text-ink">{email}</strong>{" "}
          设置一个新密码。
        </>
      }
      footer={
        <p>
          想起密码了？<AuthLink to="/signin">去登录</AuthLink>
        </p>
      }
      title="设置新密码"
    >
      <ForgotPasswordSet onSubmit={handleSubmit}>
        <DoodleButton block loading={isPending} tone="red" type="submit">
          {isPending ? "重置中…" : "重置密码"}
        </DoodleButton>
      </ForgotPasswordSet>
    </AuthCard>
  );
};

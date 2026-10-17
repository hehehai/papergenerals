import type { ResetPasswordSetFormData } from "@papergenerals/common";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage, getThrownErrorMessage } from "@/lib/auth-errors";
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
      <div className="w-full max-w-sm">
        <header>
          <img
            alt="纸上谈兵"
            className="mb-3 size-10"
            height={60}
            src="/images/logo.svg"
            width={60}
          />
          <h1 className="mb-1 text-2xl">链接无效或已过期</h1>
          <p className="mb-8 text-secondary-foreground">
            这个重置密码的链接已失效，请重新申请一个。
          </p>
        </header>
        <Button
          className="w-full"
          onClick={() => navigate({ to: "/forget-password" })}
        >
          重新申请
        </Button>
        <footer className="mt-10">
          <p className="text-secondary-foreground text-sm">
            想起密码了？
            <Link className="text-foreground hover:underline" to="/signin">
              去登录
            </Link>
          </p>
        </footer>
      </div>
    );
  }

  // Success state
  if (isSuccess) {
    return (
      <div className="w-full max-w-sm">
        <header>
          <img
            alt="纸上谈兵"
            className="mb-3 size-10"
            height={60}
            src="/images/logo.svg"
            width={60}
          />
          <h1 className="mb-1 text-2xl">密码已重置</h1>
          <p className="mb-8 text-secondary-foreground">
            密码重置成功，现在可以用新密码登录了。
          </p>
        </header>
        <Button className="w-full" onClick={() => navigate({ to: "/signin" })}>
          去登录
        </Button>
      </div>
    );
  }

  // Reset password form
  return (
    <div className="w-full max-w-sm">
      <header>
        <img
          alt="纸上谈兵"
          className="mb-3 size-10"
          height={60}
          src="/images/logo.svg"
          width={60}
        />
        <h1 className="mb-1 text-2xl">设置新密码</h1>
        <p className="mb-8 text-secondary-foreground">
          为 {email} 设置一个新密码
        </p>
      </header>
      <ForgotPasswordSet onSubmit={handleSubmit}>
        <Button className="w-full" disabled={isPending} type="submit">
          {isPending ? "重置中…" : "重置密码"}
        </Button>
      </ForgotPasswordSet>
      <footer className="mt-10">
        <p className="text-secondary-foreground text-sm">
          想起密码了？
          <Link className="text-foreground hover:underline" to="/signin">
            去登录
          </Link>
        </p>
      </footer>
    </div>
  );
};

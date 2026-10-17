import type { ResetPasswordEmailFormData } from "@papergenerals/common";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage, getThrownErrorMessage } from "@/lib/auth-errors";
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
      <div className="w-full max-w-sm">
        <header>
          <img
            alt="纸上谈兵"
            className="mb-3 size-10"
            height={60}
            src="/images/logo.svg"
            width={60}
          />
          <h1 className="mb-1 text-2xl">查收邮件</h1>
          <p className="mb-8 text-secondary-foreground">
            重置密码的验证码已发送至 {email}，请查收邮件并按提示重置密码。
          </p>
        </header>
        <div className="space-y-3">
          <Button
            className="w-full"
            onClick={() =>
              navigate({ to: "/signin", search: { mode: "email-otp" } })
            }
          >
            去登录
          </Button>
          <Button
            className="w-full"
            onClick={() => setEmailSent(false)}
            variant="secondary"
          >
            重新发送
          </Button>
        </div>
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

  // Show email input form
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
        <h1 className="mb-1 text-2xl">忘记密码</h1>
        <p className="mb-8 text-secondary-foreground">
          输入注册邮箱，我们会发一个验证码帮你重置密码。
        </p>
      </header>
      <ForgotPasswordEmail onSubmit={handleEmailSubmit}>
        <Button className="w-full" disabled={isPending} type="submit">
          {isPending ? "发送中…" : "发送验证码"}
        </Button>
      </ForgotPasswordEmail>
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

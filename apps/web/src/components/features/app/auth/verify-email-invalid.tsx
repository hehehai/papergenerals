import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage, getThrownErrorMessage } from "@/lib/auth-errors";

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
            新的验证邮件已发送至 {email}，请查收。
          </p>
        </header>
        <footer className="mt-10">
          <p className="text-secondary-foreground text-sm">
            已经验证过了？
            <Link className="text-foreground hover:underline" to="/signin">
              去登录
            </Link>
          </p>
        </footer>
      </div>
    );
  }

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
          这个验证链接已失效，请重新获取。
        </p>
      </header>
      {email && (
        <Button className="w-full" disabled={isPending} onClick={handleResend}>
          {isPending ? "发送中…" : "重新发送验证邮件"}
        </Button>
      )}
      <footer className="mt-10">
        <p className="text-secondary-foreground text-sm">
          已经验证过了？
          <Link className="text-foreground hover:underline" to="/signin">
            去登录
          </Link>
        </p>
      </footer>
    </div>
  );
};

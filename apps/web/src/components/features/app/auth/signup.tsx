import type { SignUpFormData } from "@papergenerals/common";
import { Link, useNavigate } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage, getThrownErrorMessage } from "@/lib/auth-errors";
import { turnstileSiteKey } from "@/lib/turnstile";
import { SigninThirdAuth } from "./signin-third-auth";
import { SignupForm } from "./signup-form";
import { type TurnstileHandle, TurnstileWidget } from "./turnstile-widget";

export const SignUp = () => {
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);
  // Turnstile token (sent as x-captcha-response; checked by Better Auth).
  const [captcha, setCaptcha] = useState<string | null>(null);
  const turnstile = useRef<TurnstileHandle>(null);
  const waitingForCaptcha = !!turnstileSiteKey && !captcha;

  const handleSubmit = async (data: SignUpFormData) => {
    if (waitingForCaptcha) {
      toast.info("正在确认你不是机器人，请稍等一下再点注册");
      return;
    }
    setIsPending(true);

    try {
      const { error } = await authClient.signUp.email({
        email: data.email,
        password: data.password,
        name: data.name.trim(),
        image: data.image || "",
        fetchOptions: captcha
          ? { headers: { "x-captcha-response": captcha } }
          : undefined,
      });
      if (error) {
        toast.error(getAuthErrorMessage(error, "注册失败，请稍后再试"));
      } else {
        toast.success("注册成功，欢迎加入纸上谈兵！");
        navigate({ to: "/" });
      }
    } catch (err) {
      toast.error(getThrownErrorMessage(err, "注册失败，请稍后再试"));
    } finally {
      setIsPending(false);
      // Turnstile tokens are single-use.
      turnstile.current?.reset();
    }
  };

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
        <h1 className="mb-1 text-2xl font-medium tracking-tight">注册账号</h1>
        <p className="mb-8 text-secondary-foreground">
          注册后即可发链接约好友对局，还能保留你的积分。
        </p>
      </header>
      <SignupForm onSubmit={handleSubmit}>
        <TurnstileWidget action="signup" onToken={setCaptcha} ref={turnstile} />
        <Button
          className="w-full"
          disabled={isPending || waitingForCaptcha}
          type="submit"
        >
          {isPending ? "注册中…" : waitingForCaptcha ? "人机验证中…" : "注册"}
        </Button>
      </SignupForm>
      <SigninThirdAuth />
      <footer className="mt-10">
        <p className="text-secondary-foreground text-sm">
          已有账号？
          <Link className="text-foreground hover:underline" to="/signin">
            去登录
          </Link>
        </p>
      </footer>
    </div>
  );
};

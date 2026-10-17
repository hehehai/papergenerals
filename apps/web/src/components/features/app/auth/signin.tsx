import type {
  SignInEmailFormData,
  SignInOtpFormData,
  SignInPasswordFormData,
} from "@papergenerals/common";
import { getRouteApi, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  DoodleButton,
  DoodleDivider,
  DoodleSegmented,
} from "@/components/doodle";
import { PencilError } from "@/components/features/common/form/paper-field";
import { signInPassword } from "@/functions/sign-in-password";
import { authClient } from "@/lib/auth-client";
import {
  getAuthErrorMessage,
  getThrownErrorMessage,
  isBannedAuthError,
} from "@/lib/auth-errors";
import { AuthCard, AuthLink, GuestLink } from "./auth-card";
import { SigninEmail } from "./signin-email";
import { SigninEmailOtp } from "./signin-email-otp";
import { SigninEmailPassword } from "./signin-email-password";
import { SigninThirdAuth } from "./signin-third-auth";

const signinApi = getRouteApi("/(auth)/signin");

export const SignIn = () => {
  const navigate = useNavigate();
  const { mode, error, error_description } = signinApi.useSearch();
  const [isPending, setIsPending] = useState(false);
  /** Wrong email / password, shown in red pencil above the button. */
  const [formError, setFormError] = useState<string | null>(null);

  // Handle OAuth callback errors (e.g., banned user)
  useEffect(() => {
    if (error) {
      if (
        isBannedAuthError({ code: error }) ||
        error_description?.includes("banned") ||
        error_description?.includes("封禁")
      ) {
        toast.error("你的账号已被封禁，如有疑问请联系我们", { duration: 6000 });
      } else {
        toast.error(
          getAuthErrorMessage(
            { code: error.toUpperCase(), message: error_description },
            "登录失败，请重试"
          )
        );
      }
      // Clean up URL params
      navigate({ to: "/signin" });
    }
  }, [error, error_description, navigate]);

  const handleEmailSubmit = async (data: SignInEmailFormData) => {
    setIsPending(true);
    try {
      const { error } = await authClient.signIn.magicLink({
        email: data.email,
        callbackURL: "/",
      });
      if (error) {
        toast.error(getAuthErrorMessage(error, "登录链接发送失败，请稍后再试"));
      } else {
        toast.success("登录链接已发送，快去邮箱看看吧！");
      }
    } catch (err) {
      toast.error(getThrownErrorMessage(err, "登录链接发送失败，请稍后再试"));
    } finally {
      setIsPending(false);
    }
  };

  const handlePasswordSubmit = async (data: SignInPasswordFormData) => {
    setIsPending(true);
    setFormError(null);
    try {
      const response = await signInPassword({ data });
      if (!response.ok) {
        if (isBannedAuthError(response.error)) {
          toast.error("你的账号已被封禁，如有疑问请联系我们", {
            duration: 6000,
          });
          return;
        }
        setFormError(getAuthErrorMessage(response.error, "邮箱或密码不正确"));
        return;
      }

      window.location.assign("/");
    } catch (err) {
      toast.error(getThrownErrorMessage(err, "登录失败，请稍后再试"));
    } finally {
      setIsPending(false);
    }
  };

  const handleOtpSubmit = async (data: SignInOtpFormData) => {
    if (data.otp) {
      setIsPending(true);
      try {
        const { error } = await authClient.signIn.emailOtp({
          email: data.email,
          otp: data.otp,
        });
        if (error) {
          // Handle banned user error
          if (isBannedAuthError(error)) {
            const banReason = (error as { banReason?: string })?.banReason;
            toast.error(
              banReason
                ? `你的账号已被封禁：${banReason}`
                : "你的账号已被封禁，如有疑问请联系我们",
              { duration: 6000 }
            );
            return;
          }
          toast.error(getAuthErrorMessage(error, "验证码校验失败，请重试"));
        } else {
          navigate({ to: "/" });
        }
      } catch (err) {
        toast.error(getThrownErrorMessage(err, "验证码校验失败，请重试"));
      } finally {
        setIsPending(false);
      }
    }
  };

  const signinMap = {
    email: {
      label: "邮箱链接",
      onSubmit: handleEmailSubmit,
      submitLabel: "发送登录链接",
    },
    "email-otp": {
      label: "验证码",
      onSubmit: handleOtpSubmit,
      submitLabel: "验证并登录",
    },
    password: {
      label: "密码",
      onSubmit: handlePasswordSubmit,
      submitLabel: "登录",
    },
  };

  const activeKey = mode ?? "email";
  const activeMode = signinMap[activeKey];
  const modeOptions = (
    Object.keys(signinMap) as Array<keyof typeof signinMap>
  ).map((key) => ({ value: key, label: signinMap[key].label }));

  const modeButtons = (
    <DoodleSegmented
      aria-label="登录方式"
      className="justify-center"
      onValueChange={(next) => {
        setFormError(null);
        navigate({ to: "/signin", search: { mode: next } });
      }}
      options={modeOptions}
      size="sm"
      tone="blue"
      value={activeKey}
    />
  );

  const submitButton = (
    <>
      {formError && <PencilError>{formError}</PencilError>}
      <DoodleButton block loading={isPending} tone="red" type="submit">
        {isPending ? "处理中…" : activeMode.submitLabel}
      </DoodleButton>
    </>
  );

  return (
    <AuthCard
      description="登录后，你的战绩和亲手画的棋子都会保存下来。"
      footer={
        <>
          <p>
            还没有账号？<AuthLink to="/signup">去注册</AuthLink>
          </p>
          <p>
            <AuthLink to="/forget-password">忘记密码？</AuthLink>
          </p>
        </>
      }
      title="登录"
    >
      <SigninThirdAuth />

      <DoodleDivider className="my-5" label="或者用邮箱" />

      <div className="space-y-4">
        {modeButtons}

        {activeKey === "email" && (
          <SigninEmail onSubmit={handleEmailSubmit}>{submitButton}</SigninEmail>
        )}

        {activeKey === "email-otp" && (
          <SigninEmailOtp
            onSubmit={handleOtpSubmit}
            submitButton={submitButton}
          />
        )}

        {activeKey === "password" && (
          <SigninEmailPassword onSubmit={handlePasswordSubmit}>
            {submitButton}
          </SigninEmailPassword>
        )}
      </div>

      <DoodleDivider className="mt-6 mb-3" label="或者" />
      <GuestLink />
    </AuthCard>
  );
};

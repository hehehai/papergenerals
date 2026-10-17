import type { SignUpFormData } from "@papergenerals/common";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { DoodleButton, DoodleDivider } from "@/components/doodle";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage, getThrownErrorMessage } from "@/lib/auth-errors";
import { AuthCard, AuthLink, GuestLink } from "./auth-card";
import { SigninThirdAuth } from "./signin-third-auth";
import { SignupForm } from "./signup-form";

export const SignUp = () => {
  const navigate = useNavigate();
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (data: SignUpFormData) => {
    setIsPending(true);

    try {
      const { error } = await authClient.signUp.email({
        email: data.email,
        password: data.password,
        name: data.name.trim(),
        image: data.image || "",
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
    }
  };

  return (
    <AuthCard
      description="注册后即可发链接约好友对局，你的战绩和亲手画的棋子也都会保存下来。"
      footer={
        <p>
          已有账号？<AuthLink to="/signin">去登录</AuthLink>
        </p>
      }
      title="注册"
    >
      <SignupForm onSubmit={handleSubmit}>
        <DoodleButton block loading={isPending} tone="red" type="submit">
          {isPending ? "注册中…" : "注册"}
        </DoodleButton>
      </SignupForm>
      <DoodleDivider className="my-5" label="或者" />
      <SigninThirdAuth size="md" />
      <GuestLink className="mt-5" />
    </AuthCard>
  );
};

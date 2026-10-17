import { useNavigate } from "@tanstack/react-router";
import { DoodleButton } from "@/components/doodle";
import { AuthCard, AuthLink, GuestLink } from "./auth-card";

export const ResetPasswordInvalid = () => {
  const navigate = useNavigate();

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
      <GuestLink className="mt-6" />
    </AuthCard>
  );
};

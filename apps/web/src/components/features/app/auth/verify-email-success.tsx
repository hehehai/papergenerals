import { useNavigate } from "@tanstack/react-router";
import { DoodleButton } from "@/components/doodle";
import { AuthCard, DoneNote } from "./auth-card";

export const VerifyEmailSuccess = () => {
  const navigate = useNavigate();

  return (
    <AuthCard
      description="你的邮箱已验证成功，现在可以登录账号了。"
      title="邮箱验证成功"
    >
      <DoneNote>验证通过 ✓</DoneNote>
      <DoodleButton
        block
        onClick={() => navigate({ to: "/signin" })}
        tone="green"
      >
        去登录
      </DoodleButton>
    </AuthCard>
  );
};

import { useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const VerifyEmailSuccess = () => {
  const navigate = useNavigate();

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
        <h1 className="mb-1 text-2xl">邮箱验证成功</h1>
        <p className="mb-8 text-secondary-foreground">
          你的邮箱已验证成功，现在可以登录账号了。
        </p>
      </header>
      <Button className="w-full" onClick={() => navigate({ to: "/signin" })}>
        去登录
      </Button>
    </div>
  );
};

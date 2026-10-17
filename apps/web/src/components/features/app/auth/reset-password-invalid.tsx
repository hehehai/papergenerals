import { Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const ResetPasswordInvalid = () => {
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
};

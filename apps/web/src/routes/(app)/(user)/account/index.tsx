import { UserRole } from "@papergenerals/common";
import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/formatters";
import { authQueryOptions } from "@/lib/queries";
import { getPlanLabel } from "@/lib/subscription";

export const Route = createFileRoute("/(app)/(user)/account/")({
  component: AccountDashboardPage,
});

function AccountDashboardPage() {
  const { data: user } = useSuspenseQuery(authQueryOptions());
  const isAdmin = user?.role === UserRole.ADMIN;

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="font-medium text-[11px] text-brand uppercase tracking-[0.16em]">
            我的账户
          </p>
          <h1 className="mt-2 text-balance font-medium text-3xl tracking-tight">
            欢迎回来，{user?.name || "棋友"}
          </h1>
          <p className="mt-2 text-muted-foreground text-sm">
            在这里管理你的个人资料和账号设置。
          </p>
        </div>
        {isAdmin && (
          <Button
            className="h-11 rounded-xl"
            nativeButton={false}
            render={<Link to="/panel" />}
          >
            管理后台
          </Button>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-medium text-[11px] text-muted-foreground uppercase tracking-[0.16em]">
          总览
        </h2>
        <div className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-3">
          <Stat label="注册时间" value={formatDate(user?.createdAt, "—")} />
          <Stat
            label="邮箱"
            value={user?.emailVerified ? "已验证" : "未验证"}
          />
          <Stat label="会员方案" value={getPlanLabel(user?.subscriptionPlan)} />
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-medium text-[11px] text-muted-foreground uppercase tracking-[0.16em]">
          账号
        </h2>
        <div className="grid gap-3 sm:max-w-xl">
          <QuickLink
            description="修改昵称、头像和个人资料。"
            icon="i-hugeicons-user-account"
            label="编辑个人资料"
            to="/account/profile"
          />
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-card p-5">
      <p className="text-muted-foreground text-xs uppercase tracking-wide">
        {label}
      </p>
      <p className="mt-2 truncate font-medium text-2xl tabular-nums">{value}</p>
    </div>
  );
}

function QuickLink({
  description,
  icon,
  label,
  to,
}: {
  description: string;
  icon: string;
  label: string;
  to: "/account/profile";
}) {
  return (
    <Link
      className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:border-brand"
      to={to}
    >
      <span
        className={`${icon} flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-muted text-brand-strong`}
      />
      <span className="min-w-0">
        <span className="block font-medium">{label}</span>
        <span className="mt-0.5 block text-muted-foreground text-xs">
          {description}
        </span>
      </span>
      <span className="i-hugeicons-arrow-up-right-01 ml-auto size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}

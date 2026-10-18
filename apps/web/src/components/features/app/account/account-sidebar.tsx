import { site } from "@papergenerals/common";
import { parseAvatar } from "@papergenerals/game";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import {
  DoodleButton,
  DoodleCard,
  Highlight,
  PgAvatar,
} from "@/components/doodle";
import { authClient } from "@/lib/auth-client";
import { orpc } from "@/lib/orpc";
import { authQueryOptions } from "@/lib/queries";
import { cn } from "@/lib/utils";

const dashboardItems = [
  {
    to: "/account",
    label: "总览",
    icon: "i-hugeicons-home-01",
    exact: true,
  },
  {
    to: "/feedback",
    label: "意见反馈",
    icon: "i-hugeicons-chat-feedback-01",
    exact: false,
  },
] as const;

const allAccountItems = [
  {
    to: "/account/profile",
    label: "个人资料",
    icon: "i-hugeicons-user-account",
    exact: false,
  },
  {
    to: "/account/avatar",
    label: "头像",
    icon: "i-hugeicons-paint-brush-04",
    exact: false,
  },
  {
    to: "/account/subscription",
    label: "订阅",
    icon: "i-hugeicons-credit-card",
    exact: false,
  },
  {
    to: "/account/settings",
    label: "设置",
    icon: "i-hugeicons-settings-01",
    exact: false,
  },
] as const;

// 订阅 only while paid plans are switched on (site.billingEnabled).
const accountItems = allAccountItems.filter(
  (item) => site.billingEnabled || item.to !== "/account/subscription"
);

const navigationItems = [...dashboardItems, ...accountItems];

type NavItem = (typeof navigationItems)[number];

export function AccountSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { data: user } = useSuspenseQuery(authQueryOptions());
  const { data: profile } = useQuery(orpc.app.user.getProfile.queryOptions());
  const displayUser = {
    ...user,
    name: profile?.name ?? user?.name ?? "棋友",
    email: profile?.email ?? user?.email ?? "",
    avatar: profile?.avatar ?? parseAvatar(user?.avatar),
  };
  const isActive = (item: NavItem) =>
    item.exact
      ? location.pathname === item.to
      : location.pathname.startsWith(item.to);

  const signOut = async () => {
    await authClient.signOut();
    await navigate({ to: "/" });
  };

  return (
    <aside className="min-w-0 space-y-5">
      <DoodleCard className="px-5 pt-7 pb-5" rotate={-0.8} tape tone="white">
        <div className="flex items-center gap-4 lg:flex-col lg:text-center">
          <Link
            aria-label="换头像"
            className="dd-focus shrink-0 rounded-full transition-transform hover:-rotate-3"
            to="/account/avatar"
          >
            <PgAvatar config={displayUser.avatar} seed={user?.id} size={84} />
          </Link>
          <div className="min-w-0 lg:w-full">
            <p className="truncate font-hand text-[1.75rem] text-ink leading-tight">
              {displayUser.name}
            </p>
            <p className="mt-0.5 truncate font-read text-pencil-muted text-sm">
              {displayUser.email}
            </p>
          </div>
        </div>
        <DoodleButton
          block
          className="mt-4"
          onClick={signOut}
          size="sm"
          tone="ghost"
        >
          退出登录
        </DoodleButton>
      </DoodleCard>

      {/* Mobile / tablet: one scrollable row of chips. */}
      <nav
        aria-label="我的账户"
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden"
      >
        {navigationItems.map((item) => (
          <NavChip active={isActive(item)} item={item} key={item.to} />
        ))}
      </nav>

      {/* Desktop: notebook index. */}
      <div className="hidden px-1 lg:block">
        <NavGroup items={dashboardItems} isActive={isActive} title="我的空间" />
        <NavGroup items={accountItems} isActive={isActive} title="账号" />
      </div>
    </aside>
  );
}

function NavGroup({
  title,
  items,
  isActive,
}: {
  title: string;
  items: readonly NavItem[];
  isActive: (item: NavItem) => boolean;
}) {
  return (
    <div className="mb-5">
      <p className="mb-1.5 px-2 font-hand text-faint text-xl">{title}</p>
      <nav aria-label={title} className="space-y-0.5">
        {items.map((item) => {
          const active = isActive(item);
          return (
            <Link
              aria-current={active ? "page" : undefined}
              className={cn(
                "dd-focus flex items-center gap-2.5 px-2 py-2 font-cute text-[1.0625rem] transition-colors",
                active ? "text-ink" : "text-pencil-muted hover:text-ink"
              )}
              key={item.to}
              to={item.to}
            >
              <span className={cn(item.icon, "size-[1.1rem] shrink-0")} />
              {active ? <Highlight>{item.label}</Highlight> : item.label}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function NavChip({ item, active }: { item: NavItem; active: boolean }) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={cn(
        "dd-focus inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border-2 px-3 py-1.5 font-cute text-base transition-colors",
        active
          ? "border-ink bg-crayon-yellow-light text-ink"
          : "border-ink/20 border-dashed bg-paper-white/70 text-pencil-muted hover:text-ink"
      )}
      style={{ borderRadius: "var(--dd-wobble)" }}
      to={item.to}
    >
      <span className={cn(item.icon, "size-4")} />
      {item.label}
    </Link>
  );
}

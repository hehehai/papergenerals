import { site } from "@papergenerals/common";
import { parseAvatar } from "@papergenerals/game";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useLocation } from "@tanstack/react-router";
import { getPathWithoutLocale } from "intlayer";
import { useIntlayer } from "react-intlayer";
import {
  DoodleButton,
  DoodleCard,
  Highlight,
  PgAvatar,
} from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { authClient } from "@/lib/auth-client";
import { orpc } from "@/lib/orpc";
import { authQueryOptions } from "@/lib/queries";
import { cn } from "@/lib/utils";
import { forgetCachedPages } from "@/pwa/register";

const dashboardItems = [
  {
    to: "/account",
    labelKey: "overview",
    icon: "i-hugeicons-home-01",
    exact: true,
  },
  {
    to: "/feedback",
    labelKey: "feedback",
    icon: "i-hugeicons-chat-feedback-01",
    exact: false,
  },
] as const;

const allAccountItems = [
  {
    to: "/account/profile",
    labelKey: "profile",
    icon: "i-hugeicons-user-account",
    exact: false,
  },
  {
    to: "/account/avatar",
    labelKey: "avatar",
    icon: "i-hugeicons-paint-brush-04",
    exact: false,
  },
  {
    to: "/account/subscription",
    labelKey: "subscription",
    icon: "i-hugeicons-credit-card",
    exact: false,
  },
  {
    to: "/account/settings",
    labelKey: "settings",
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

/** Item labels (static field reads, so the dictionary can be purged). */
function useNavLabels(): Record<NavItem["labelKey"], React.ReactNode> {
  const c = useIntlayer("account-sidebar");
  return {
    overview: c.overview,
    feedback: c.feedback,
    profile: c.profile,
    avatar: c.avatar,
    subscription: c.subscription,
    settings: c.settings,
  };
}

export function AccountSidebar() {
  const c = useIntlayer("account-sidebar");
  const location = useLocation();
  const navigate = useLocalizedNavigate();
  const { data: user } = useSuspenseQuery(authQueryOptions());
  const { data: profile } = useQuery(orpc.app.user.getProfile.queryOptions());
  const displayUser = {
    ...user,
    name: profile?.name ?? user?.name ?? c.fallbackName.value,
    email: profile?.email ?? user?.email ?? "",
    avatar: profile?.avatar ?? parseAvatar(user?.avatar),
  };
  const path = getPathWithoutLocale(location.pathname);
  const isActive = (item: NavItem) =>
    item.exact ? path === item.to : path.startsWith(item.to);

  const signOut = async () => {
    await authClient.signOut();
    // The pages kept for offline use show the account: forget them.
    await forgetCachedPages();
    await navigate({ to: "/" });
  };

  return (
    <aside className="min-w-0 space-y-5">
      <DoodleCard className="px-5 pt-7 pb-5" rotate={-0.8} tape tone="white">
        <div className="flex items-center gap-4 lg:flex-col lg:text-center">
          <LocalizedLink
            aria-label={c.changeAvatar.value}
            className="dd-focus shrink-0 rounded-full transition-transform hover:-rotate-3"
            to="/account/avatar"
          >
            <PgAvatar config={displayUser.avatar} seed={user?.id} size={84} />
          </LocalizedLink>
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
          {c.signOut}
        </DoodleButton>
      </DoodleCard>

      {/* Mobile / tablet: one scrollable row of chips. */}
      <nav
        aria-label={c.myAccount.value}
        className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden"
      >
        {navigationItems.map((item) => (
          <NavChip active={isActive(item)} item={item} key={item.to} />
        ))}
      </nav>

      {/* Desktop: notebook index. */}
      <div className="hidden px-1 lg:block">
        <NavGroup
          isActive={isActive}
          items={dashboardItems}
          title={c.mySpace.value}
        />
        <NavGroup
          isActive={isActive}
          items={accountItems}
          title={c.accountGroup.value}
        />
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
  const label = useNavLabels();
  return (
    <div className="mb-5">
      <p className="mb-1.5 px-2 font-hand text-faint text-xl">{title}</p>
      <nav aria-label={title} className="space-y-0.5">
        {items.map((item) => {
          const active = isActive(item);
          return (
            <LocalizedLink
              aria-current={active ? "page" : undefined}
              className={cn(
                "dd-focus flex items-center gap-2.5 px-2 py-2 font-cute text-[1.0625rem] transition-colors",
                active ? "text-ink" : "text-pencil-muted hover:text-ink"
              )}
              key={item.to}
              to={item.to}
            >
              <span className={cn(item.icon, "size-[1.1rem] shrink-0")} />
              {active ? (
                <Highlight>{label[item.labelKey]}</Highlight>
              ) : (
                label[item.labelKey]
              )}
            </LocalizedLink>
          );
        })}
      </nav>
    </div>
  );
}

function NavChip({ item, active }: { item: NavItem; active: boolean }) {
  const label = useNavLabels();
  return (
    <LocalizedLink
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
      {label[item.labelKey]}
    </LocalizedLink>
  );
}

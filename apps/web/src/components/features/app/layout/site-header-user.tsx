import { site, UserRole } from "@papergenerals/common";
import { parseAvatar } from "@papergenerals/game";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useIntlayer } from "react-intlayer";
import { PgAvatar } from "@/components/doodle";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { authClient } from "@/lib/auth-client";
import { orpc } from "@/lib/orpc";
import { forgetCachedPages } from "@/pwa/register";

interface SiteHeaderUserProps {
  initialUser: {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    avatar?: string | null;
    role?: string | null;
  };
}

export function SiteHeaderUser({ initialUser }: SiteHeaderUserProps) {
  const { userMenu: m } = useIntlayer("site-layout");
  // /panel is Chinese-only and outside {-$locale}: a plain navigate.
  const navigate = useNavigate();
  const localizedNavigate = useLocalizedNavigate();
  const { data: session } = authClient.useSession();

  // Use session data if available, otherwise use initial user data from server
  const user = session?.user ?? initialUser;
  const { data: profile } = useQuery({
    ...orpc.app.user.getProfile.queryOptions(),
    enabled: !!user?.id,
  });
  const displayUser = {
    ...user,
    name: profile?.name ?? user.name,
    email: profile?.email ?? user.email,
    // 手绘组合头像 (OAuth photos are not shown on user pages).
    avatar: profile?.avatar ?? parseAvatar(user.avatar),
  };
  const isAdmin = user.role === UserRole.ADMIN;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            aria-label={m.label({ name: displayUser.name }).value}
            className="dd-focus group/user flex max-w-48 items-center gap-2 py-1 font-cute text-[1.0625rem] text-ink"
            type="button"
          >
            <PgAvatar config={displayUser.avatar} seed={user.id} size={38} />
            <span className="hidden truncate sm:inline">
              {displayUser.name}
            </span>
            <svg
              aria-hidden="true"
              className="hidden size-3.5 shrink-0 text-pencil transition-transform group-aria-expanded/user:rotate-180 sm:block"
              fill="none"
              viewBox="0 0 14 14"
            >
              <path
                d="M2.5 5c1.6 1.4 3 2.8 4.6 4.2C8.6 7.7 10 6.3 11.6 4.8"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="1.8"
              />
            </svg>
          </button>
        }
      />

      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-2.5 font-normal">
            <PgAvatar config={displayUser.avatar} seed={user.id} size={44} />
            <div className="flex min-w-0 flex-col gap-0.5">
              <p className="truncate text-ink text-base leading-tight">
                {displayUser.name}
              </p>
              <p className="truncate text-muted-foreground text-xs">
                {displayUser.email}
              </p>
            </div>
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          {isAdmin && (
            <DropdownMenuItem onClick={() => navigate({ to: "/panel" })}>
              <span className="i-hugeicons-dashboard-browsing" />
              {m.admin}
            </DropdownMenuItem>
          )}

          <DropdownMenuItem render={<LocalizedLink to="/account" />}>
            <span className="i-hugeicons-home-01" />
            {m.account}
          </DropdownMenuItem>

          <DropdownMenuItem render={<LocalizedLink to="/account/profile" />}>
            <span className="i-hugeicons-user-account" />
            {m.profile}
          </DropdownMenuItem>

          <DropdownMenuItem render={<LocalizedLink to="/account/avatar" />}>
            <span className="i-hugeicons-paint-brush-04" />
            {m.avatar}
          </DropdownMenuItem>

          {site.billingEnabled && (
            <DropdownMenuItem
              render={<LocalizedLink to="/account/subscription" />}
            >
              <span className="i-hugeicons-credit-card" />
              {m.subscription}
            </DropdownMenuItem>
          )}

          <DropdownMenuItem render={<LocalizedLink to="/account/settings" />}>
            <span className="i-hugeicons-account-setting-03" />
            {m.settings}
          </DropdownMenuItem>

          <DropdownMenuItem render={<LocalizedLink to="/feedback" />}>
            <span className="i-hugeicons-chat-feedback-01" />
            {m.feedback}
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />

        <DropdownMenuGroup>
          <DropdownMenuItem
            onClick={() => {
              authClient.signOut({
                fetchOptions: {
                  onSuccess: () => {
                    // Pages kept for offline use show the account.
                    void forgetCachedPages();
                    localizedNavigate({ to: "/" });
                  },
                },
              });
            }}
            variant="destructive"
          >
            <span className="i-hugeicons-logout-01" />
            {m.signOut}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

import { site } from "@papergenerals/common";
import { Link } from "@tanstack/react-router";
import Logo from "@/components/shared/logo";
import { Button } from "@/components/ui/button";
import { SiteHeaderUser } from "./site-header-user";
import { SiteMobileNav, SiteNav } from "./site-nav";

export interface SiteHeaderProps {
  user: {
    id: string;
    name: string;
    email: string;
    image?: string | null;
    role?: string | null;
  } | null;
}

export function SiteHeader({ user }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-app pt-[env(safe-area-inset-top)] backdrop-blur-xl">
      <div className="container mx-auto flex min-h-15 max-w-7xl items-center gap-x-2 px-4 sm:gap-x-6 lg:gap-x-8">
        <Link
          aria-label={site.siteName}
          className="group flex min-w-0 shrink-0 items-center gap-2.5"
          to="/"
        >
          <Logo className="size-8 shrink-0" />
          <span className="flex min-w-0 items-baseline gap-2 lg:max-xl:hidden">
            <span className="truncate font-medium text-base sm:text-lg">
              {site.nameZh}
            </span>
            <span className="hidden truncate text-muted-foreground text-xs sm:inline">
              {site.name}
            </span>
          </span>
        </Link>

        <SiteMobileNav user={Boolean(user)} />
        <SiteNav />

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
          {user ? (
            <SiteHeaderUser initialUser={user} />
          ) : (
            <>
              <Button
                className="hidden rounded-full sm:inline-flex"
                nativeButton={false}
                render={<Link to="/signin" />}
                variant="outline"
              >
                登录
              </Button>
              <Button
                className="rounded-full max-sm:h-9 max-sm:px-3 max-sm:text-xs"
                nativeButton={false}
                render={<Link to="/signup" />}
              >
                免费注册
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

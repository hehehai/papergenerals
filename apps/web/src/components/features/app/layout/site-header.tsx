import { site } from "@papergenerals/common";
import { Link } from "@tanstack/react-router";
import { DoodleButton, DoodleDivider } from "@/components/doodle";
import { SiteHeaderUser } from "./site-header-user";
import { SiteMobileNav, SiteNav } from "./site-nav";
import { SiteWordmark } from "./site-wordmark";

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
    <header className="sticky top-0 z-40 w-full bg-[rgb(250_246_236/0.9)] pt-[env(safe-area-inset-top)] backdrop-blur-[3px]">
      <div className="container mx-auto flex min-h-16 max-w-7xl items-center gap-x-3 px-4 sm:gap-x-6 lg:gap-x-10">
        <Link
          aria-label={site.siteName}
          className="group dd-focus flex min-w-0 shrink-0 items-center"
          to="/"
        >
          <SiteWordmark className="flex items-center gap-2" />
        </Link>

        <SiteNav />

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          {user ? (
            <SiteHeaderUser initialUser={user} />
          ) : (
            <>
              <DoodleButton
                className="max-sm:hidden"
                render={<Link to="/signin" />}
                size="sm"
              >
                登录
              </DoodleButton>
              <DoodleButton render={<Link to="/signup" />} size="sm" tone="red">
                免费注册
              </DoodleButton>
            </>
          )}
          <SiteMobileNav user={Boolean(user)} />
        </div>
      </div>
      <DoodleDivider
        className="pointer-events-none absolute inset-x-0 -bottom-1"
        color="rgba(47,43,58,.55)"
        seed="site-header-rule"
      />
    </header>
  );
}

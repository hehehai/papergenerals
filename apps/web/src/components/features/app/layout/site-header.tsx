import { lazy, useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton, DoodleDivider } from "@/components/doodle";
import { LocaleSwitcher } from "@/components/i18n/locale-switcher";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { LazySlot } from "@/components/shared/widget-boundary";
import { useMediaQuery } from "@/hooks/use-media-query";
import { SiteHeaderUserPlaceholder } from "./site-header-user-button";
import { SiteMobileNavButton, SiteNav } from "./site-nav";
import { SiteWordmark } from "./site-wordmark";

// Keep the signed-in profile live; load the sheet only below lg.
const SiteHeaderUser = lazy(() =>
  import("./site-header-user").then((m) => ({ default: m.SiteHeaderUser }))
);
const SiteMobileNav = lazy(() =>
  import("./site-mobile-nav").then((m) => ({ default: m.SiteMobileNav }))
);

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
  const c = useIntlayer("site-layout");
  return (
    <header className="sticky top-0 z-40 w-full bg-[rgb(250_246_236/0.9)] pt-[env(safe-area-inset-top)] backdrop-blur-[3px]">
      <div className="container mx-auto flex min-h-16 max-w-7xl items-center gap-x-2 px-3 sm:gap-x-6 sm:px-4 lg:gap-x-10">
        <LocalizedLink
          aria-label={c.siteName.value}
          className="group dd-focus flex min-w-0 shrink-0 items-center"
          to="/"
        >
          <SiteWordmark className="flex items-center gap-2" />
        </LocalizedLink>

        <SiteNav />

        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          <LocaleSwitcher className="max-lg:hidden" />
          {user ? (
            <LazySlot
              fallback={<SiteHeaderUserPlaceholder initialUser={user} />}
              name="header account menu"
            >
              <SiteHeaderUser initialUser={user} />
            </LazySlot>
          ) : (
            <>
              <DoodleButton
                className="max-sm:hidden"
                render={<LocalizedLink to="/signin" />}
                size="sm"
              >
                {c.signIn}
              </DoodleButton>
              <DoodleButton
                render={<LocalizedLink to="/signup" />}
                size="sm"
                tone="red"
              >
                {c.signUp}
              </DoodleButton>
            </>
          )}
          <LocaleSwitcher className="-mx-2 lg:hidden" compact />
          <MobileMenu user={Boolean(user)} />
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

function MobileMenu({ user }: { user: boolean }) {
  const wide = useMediaQuery("(min-width: 64rem)", true);
  const [open, setOpen] = useState(false);
  const button = (
    <SiteMobileNavButton
      aria-expanded={false}
      aria-haspopup="dialog"
      onClick={() => setOpen(true)}
    />
  );
  // Preserve a click during hydration or while the sheet is loading.
  if (wide) return button;
  return (
    <LazySlot fallback={button} name="mobile menu">
      <SiteMobileNav onOpenChange={setOpen} open={open} user={user} />
    </LazySlot>
  );
}

import { site } from "@papergenerals/common";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  DoodleButton,
  Grass,
  Mushroom,
  PaperPage,
  Underline,
  Whale,
} from "@/components/doodle";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LocaleSwitcher } from "@/components/i18n/locale-switcher";
import {
  LocalizedLink,
  type LocalizedTo,
} from "@/components/i18n/localized-link";
import { SiteWordmark } from "./site-wordmark";

type NavHref = Extract<
  LocalizedTo,
  | "/"
  | "/ai"
  | "/learn"
  | "/workshop"
  | "/about"
  | "/prices"
  | "/account"
  | "/feedback"
>;

function useMainLinks(): Array<{ href: NavHref; label: string }> {
  const { nav } = useIntlayer("site-layout");
  return [
    { href: "/", label: nav.play.value },
    { href: "/ai", label: nav.ai.value },
    { href: "/learn", label: nav.learn.value },
    { href: "/workshop", label: nav.workshop.value },
    { href: "/about", label: nav.about.value },
  ];
}

/** Desktop nav: handwritten tabs, the current one gets a red scribble. */
export function SiteNav() {
  const c = useIntlayer("site-layout");
  const mainLinks = useMainLinks();
  return (
    <nav
      aria-label={c.mainNav.value}
      className="hidden items-center gap-1 lg:flex"
    >
      {mainLinks.map((link) => (
        <LocalizedLink
          activeOptions={{ exact: link.href === "/" }}
          className="dd-focus group/nav px-3 py-2 font-cute text-[1.1875rem] text-pencil transition-colors hover:text-ink aria-[current=page]:text-ink"
          key={link.href}
          to={link.href}
        >
          {({ isActive }) => (
            <Underline
              className={
                isActive
                  ? undefined
                  : "[&>svg]:opacity-0 [&>svg]:transition-opacity group-hover/nav:[&>svg]:opacity-35"
              }
              color={isActive ? "#e0572e" : "#9a93a0"}
              seed={`nav-${link.href}`}
              single={!isActive}
            >
              {link.label}
            </Underline>
          )}
        </LocalizedLink>
      ))}
    </nav>
  );
}

function MenuIcon() {
  return (
    <svg aria-hidden="true" className="size-7" fill="none" viewBox="0 0 28 28">
      <g stroke="currentColor" strokeLinecap="round" strokeWidth="2.2">
        <path d="M4.5 8.2c6-.9 12.4-.4 19 .3" />
        <path d="M4 14.3c6.8.4 13-.5 19.6-.1" />
        <path d="M5 20.4c5.6-.6 11.8.3 18.2-.4" />
      </g>
    </svg>
  );
}

/** Mobile: a notebook page slides in from the right. */
export function SiteMobileNav({ user }: { user: boolean }) {
  const c = useIntlayer("site-layout");
  const mainLinks = useMainLinks();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Sheet onOpenChange={setOpen} open={open}>
      <SheetTrigger
        render={
          <button
            aria-label={c.mobile.open.value}
            className="dd-focus inline-flex size-11 items-center justify-center text-ink transition-transform hover:-rotate-6 lg:hidden"
            type="button"
          />
        }
      >
        <MenuIcon />
      </SheetTrigger>
      <SheetContent
        className="w-[min(21rem,88vw)] gap-0 overflow-hidden p-0 lg:hidden"
        side="right"
      >
        <PaperPage
          className="flex h-full flex-col [--dd-margin-x:36px]"
          variant="ruled"
        >
          <SheetHeader className="px-5 pt-5 pb-2 pl-12">
            <SheetTitle className="text-left">
              <SiteWordmark className="flex items-center gap-2" />
            </SheetTitle>
            <SheetDescription className="font-hand text-lg text-pencil-muted">
              {c.description}
            </SheetDescription>
          </SheetHeader>
          <nav
            aria-label={c.mobile.nav.value}
            className="flex flex-1 flex-col gap-6 overflow-y-auto py-4 pr-5 pl-12"
          >
            <MobileSection label={c.mobile.start.value}>
              {mainLinks.map((link) => (
                <MobileLink
                  href={link.href}
                  key={link.href}
                  label={link.label}
                  onNavigate={close}
                />
              ))}
              {site.billingEnabled && (
                <MobileLink
                  href="/prices"
                  label={c.nav.pricing.value}
                  onNavigate={close}
                />
              )}
            </MobileSection>
            {user ? (
              <MobileSection label={c.mobile.mine.value}>
                <MobileLink
                  href="/account"
                  label={c.nav.account.value}
                  onNavigate={close}
                />
                <MobileLink
                  href="/feedback"
                  label={c.nav.feedback.value}
                  onNavigate={close}
                />
              </MobileSection>
            ) : (
              <div className="flex flex-col gap-3 pt-1">
                <DoodleButton
                  block
                  onClick={close}
                  render={<LocalizedLink to="/signup" />}
                  tone="red"
                >
                  {c.signUp}
                </DoodleButton>
                <DoodleButton
                  block
                  onClick={close}
                  render={<LocalizedLink to="/signin" />}
                >
                  {c.signIn}
                </DoodleButton>
              </div>
            )}
            <MobileSection label={c.mobile.language.value}>
              <LocaleSwitcher className="-ml-1.5 text-[1.3125rem]" />
            </MobileSection>
          </nav>
          <div
            aria-hidden="true"
            className="relative h-24 shrink-0 pb-[env(safe-area-inset-bottom)]"
          >
            <Grass className="absolute bottom-4 left-12 w-10" />
            <Mushroom className="absolute bottom-4 left-22 w-9" />
            <Whale animate="bob" className="absolute right-4 bottom-2 w-28" />
          </div>
        </PaperPage>
      </SheetContent>
    </Sheet>
  );
}

function MobileSection({
  children,
  label,
}: React.PropsWithChildren<{ label: string }>) {
  return (
    <section className="flex flex-col">
      <p className="pb-1 font-hand text-crayon-red text-xl">{label}</p>
      {children}
    </section>
  );
}

function MobileLink({
  href,
  label,
  onNavigate,
}: {
  href: NavHref;
  label: string;
  onNavigate: () => void;
}) {
  return (
    <LocalizedLink
      activeOptions={{ exact: href === "/" }}
      className="dd-focus flex min-h-[34px] items-center self-start py-1 font-cute text-[1.3125rem] text-ink-soft aria-[current=page]:text-ink"
      onClick={onNavigate}
      to={href}
    >
      {({ isActive }) => (
        <Underline hidden={!isActive} seed={`m-${href}`}>
          {label}
        </Underline>
      )}
    </LocalizedLink>
  );
}

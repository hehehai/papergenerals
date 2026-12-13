import { site } from "@papergenerals/common";
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  DoodleButton,
  Grass,
  Acorn,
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
import { LocalizedLink } from "@/components/i18n/localized-link";
import { type NavHref, SiteMobileNavButton, useMainLinks } from "./site-nav";
import { SiteWordmark } from "./site-wordmark";

/** Mobile: a notebook page slides in from the right. */
export function SiteMobileNav({ user }: { user: boolean }) {
  const c = useIntlayer("site-layout");
  const mainLinks = useMainLinks();
  // Mount on the first activation, then let SheetTrigger handle reopens.
  const [open, setOpen] = useState(true);
  const close = () => setOpen(false);
  return (
    <Sheet onOpenChange={setOpen} open={open}>
      <SheetTrigger render={<SiteMobileNavButton />} />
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
            <Acorn className="absolute bottom-4 left-22 w-9" />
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

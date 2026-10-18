import { site } from "@papergenerals/common";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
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
import { SiteWordmark } from "./site-wordmark";

type NavHref =
  | "/"
  | "/ai"
  | "/workshop"
  | "/about"
  | "/prices"
  | "/account"
  | "/feedback"
  | "/signin"
  | "/signup";

const mainLinks: Array<{ href: NavHref; label: string }> = [
  { href: "/", label: "对局" },
  { href: "/ai", label: "人机对战" },
  { href: "/workshop", label: "棋子工坊" },
  { href: "/about", label: "关于" },
];

/** Desktop nav: handwritten tabs, the current one gets a red scribble. */
export function SiteNav() {
  return (
    <nav aria-label="主导航" className="hidden items-center gap-1 lg:flex">
      {mainLinks.map((link) => (
        <Link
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
        </Link>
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
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Sheet onOpenChange={setOpen} open={open}>
      <SheetTrigger
        render={
          <button
            aria-label="打开导航"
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
              {site.descriptionZh}
            </SheetDescription>
          </SheetHeader>
          <nav
            aria-label="移动端导航"
            className="flex flex-1 flex-col gap-6 overflow-y-auto py-4 pr-5 pl-12"
          >
            <MobileSection label="开始">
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
                  label="会员与价格"
                  onNavigate={close}
                />
              )}
            </MobileSection>
            {user ? (
              <MobileSection label="我的">
                <MobileLink
                  href="/account"
                  label="我的账户"
                  onNavigate={close}
                />
                <MobileLink
                  href="/feedback"
                  label="意见反馈"
                  onNavigate={close}
                />
              </MobileSection>
            ) : (
              <div className="flex flex-col gap-3 pt-1">
                <DoodleButton
                  block
                  onClick={close}
                  render={<Link to="/signup" />}
                  tone="red"
                >
                  免费注册
                </DoodleButton>
                <DoodleButton
                  block
                  onClick={close}
                  render={<Link to="/signin" />}
                >
                  登录
                </DoodleButton>
              </div>
            )}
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
    <Link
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
    </Link>
  );
}

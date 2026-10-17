import { site } from "@papergenerals/common";
import { Link } from "@tanstack/react-router";
import Logo from "@/components/shared/logo";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type NavHref =
  | "/"
  | "/ai"
  | "/workshop"
  | "/leaderboard"
  | "/about"
  | "/prices"
  | "/account"
  | "/feedback"
  | "/signin"
  | "/signup";

const mainLinks: Array<{ href: NavHref; label: string; icon: string }> = [
  { href: "/", label: "对局", icon: "i-hugeicons-chess-01" },
  { href: "/ai", label: "人机对战", icon: "i-hugeicons-robot-01" },
  { href: "/workshop", label: "棋子工坊", icon: "i-hugeicons-paint-brush-01" },
  { href: "/leaderboard", label: "排行榜", icon: "i-hugeicons-ranking" },
  { href: "/about", label: "关于", icon: "i-hugeicons-information-circle" },
];

export function SiteNav() {
  return (
    <nav aria-label="主导航" className="hidden items-center gap-1 lg:flex">
      {mainLinks.map((link) => (
        <Link
          activeOptions={{ exact: link.href === "/" }}
          activeProps={{ className: "bg-background/80 text-foreground" }}
          className="rounded-full px-3 py-2 text-sm text-muted-foreground transition hover:bg-background/80 hover:text-foreground"
          key={link.href}
          to={link.href}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

export function SiteMobileNav({ user }: { user: boolean }) {
  return (
    <Sheet>
      <SheetTrigger
        render={
          <button
            aria-label="打开导航"
            className="inline-flex size-10 items-center justify-center rounded-full text-foreground transition hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
            type="button"
          />
        }
      >
        <span aria-hidden="true" className="i-hugeicons-menu-01 size-5" />
      </SheetTrigger>
      <SheetContent
        className="w-[min(22rem,100vw)] gap-0 overflow-hidden border-border/80 bg-app p-0 lg:hidden"
        side="left"
      >
        <SheetHeader className="border-b border-border/80 px-5 py-4 pr-14">
          <SheetTitle className="flex items-center gap-2.5 text-left font-medium">
            <Logo className="size-7" />
            {site.siteName}
          </SheetTitle>
          <SheetDescription className="sr-only">
            {site.descriptionZh}
          </SheetDescription>
        </SheetHeader>
        <nav
          aria-label="移动端导航"
          className="flex flex-col gap-7 overflow-y-auto px-4 py-5 pb-[max(1rem,env(safe-area-inset-bottom))]"
        >
          <MobileSection label="开始">
            {mainLinks.map((link) => (
              <MobileLink href={link.href} key={link.href} label={link.label} />
            ))}
            <MobileLink href="/prices" label="会员与价格" />
          </MobileSection>
          {user ? (
            <MobileSection label="我的">
              <MobileLink href="/account" label="我的账户" />
              <MobileLink href="/feedback" label="意见反馈" />
            </MobileSection>
          ) : (
            <MobileSection label="我的">
              <MobileLink href="/signin" label="登录" />
              <MobileLink href="/signup" label="注册账号" />
            </MobileSection>
          )}
        </nav>
      </SheetContent>
    </Sheet>
  );
}

function MobileSection({
  children,
  label,
}: React.PropsWithChildren<{ label: string }>) {
  return (
    <section className="flex flex-col gap-1">
      <p className="px-2.5 pb-1.5 font-medium text-[11px] text-brand uppercase tracking-[0.16em]">
        {label}
      </p>
      {children}
    </section>
  );
}

function MobileLink({ href, label }: { href: NavHref; label: string }) {
  return (
    <SheetClose
      render={
        <Link
          className="flex min-h-11 items-center rounded-2xl px-2.5 py-2 text-sm font-medium transition hover:bg-background/80 focus-visible:bg-background focus-visible:outline-none"
          to={href}
        />
      }
    >
      {label}
    </SheetClose>
  );
}

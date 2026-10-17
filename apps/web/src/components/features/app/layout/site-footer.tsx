import { site } from "@papergenerals/common";
import { Link } from "@tanstack/react-router";
import Logo from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";

const linkClassName =
  "text-muted-foreground text-sm transition hover:text-foreground";
const currentYear = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="border-t border-footer-border bg-footer">
      <div className="container mx-auto max-w-7xl px-4 pt-12 pb-[max(3rem,env(safe-area-inset-bottom))] md:py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="sm:col-span-2 lg:col-span-3">
            <Link className="inline-flex items-center gap-2.5" to="/">
              <Logo className="size-8" />
              <span className="font-medium text-base">
                {site.nameZh}
                <span className="ml-2 text-muted-foreground text-sm">
                  {site.name}
                </span>
              </span>
            </Link>
            <p className="mt-3 max-w-sm text-muted-foreground text-sm leading-relaxed">
              {site.descriptionZh}
            </p>
          </div>
          <FooterColumn title="开始">
            <Link className={linkClassName} to="/">
              对局
            </Link>
            <Link className={linkClassName} to="/workshop">
              棋子工坊
            </Link>
            <Link className={linkClassName} to="/leaderboard">
              排行榜
            </Link>
          </FooterColumn>
          <FooterColumn title="关于">
            <Link className={linkClassName} to="/about">
              关于{site.nameZh}
            </Link>
            <Link className={linkClassName} to="/prices">
              会员与价格
            </Link>
            <Link className={linkClassName} to="/feedback">
              意见反馈
            </Link>
            <a
              className={linkClassName}
              href={site.githubUrl}
              rel="noreferrer"
              target="_blank"
            >
              GitHub
            </a>
          </FooterColumn>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-footer-border pt-6 text-muted-foreground text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <ThemeToggle />
            <p>
              © {currentYear} {site.nameZh} · {site.name}
            </p>
          </div>
          <p>落子无悔，纸上谈兵。</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({
  children,
  title,
}: React.PropsWithChildren<{ title: string }>) {
  return (
    <nav aria-label={title}>
      <p className="font-medium text-sm">{title}</p>
      <ul className="mt-3 space-y-2">
        {Array.isArray(children) ? (
          children.map((child, index) => <li key={index}>{child}</li>)
        ) : (
          <li>{children}</li>
        )}
      </ul>
    </nav>
  );
}

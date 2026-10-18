import { site } from "@papergenerals/common";
import { Link } from "@tanstack/react-router";
import { Children } from "react";
import {
  Flower,
  Grass,
  Heart,
  Mushroom,
  PaperPlane,
  Whale,
} from "@/components/doodle";
import { SiteWordmark } from "./site-wordmark";

const linkClassName =
  "dd-focus font-cute text-[1.0625rem] text-ink-soft transition-colors hover:text-crayon-red";
const currentYear = new Date().getFullYear();

/** Torn notebook strip at the bottom of every user page. */
export function SiteFooter() {
  return (
    <footer className="relative drop-shadow-[0_-3px_4px_rgb(80_60_30/0.1)]">
      <div className="paper-torn relative overflow-hidden pt-14">
        <div className="container relative mx-auto max-w-7xl px-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-5">
            <div className="col-span-2 lg:col-span-3">
              <Link className="group dd-focus inline-flex" to="/">
                <SiteWordmark className="flex items-center gap-2" />
              </Link>
              <p className="mt-3 flex max-w-sm items-start gap-2 font-hand text-pencil text-xl leading-relaxed">
                {site.descriptionZh}
                <Heart className="mt-1 w-6 shrink-0 -rotate-12" />
              </p>
            </div>
            <FooterColumn title="开始">
              <Link className={linkClassName} to="/">
                对局
              </Link>
              <Link className={linkClassName} to="/ai">
                人机对战
              </Link>
              <Link className={linkClassName} to="/workshop">
                棋子工坊
              </Link>
            </FooterColumn>
            <FooterColumn title="关于">
              <Link className={linkClassName} to="/about">
                关于{site.nameZh}
              </Link>
              {site.billingEnabled && (
                <Link className={linkClassName} to="/prices">
                  会员与价格
                </Link>
              )}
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

          <div className="relative mt-10 flex flex-wrap items-end justify-between gap-x-5 gap-y-2 border-[rgb(47_43_58/0.25)] border-t-[1.5px] border-dashed pt-5 text-pencil-muted text-sm">
            <p className="font-cute">
              © {currentYear} {site.nameZh} · {site.name}
            </p>
            <p className="pr-32 font-hand text-pencil text-xl sm:pr-40 md:pr-64">
              落子无悔，纸上谈兵。
            </p>
          </div>
        </div>

        <div aria-hidden="true">
          <PaperPlane className="absolute top-8 right-[8%] hidden w-24 -rotate-6 md:block" />
          <Grass className="absolute right-[13.5rem] bottom-3 hidden w-9 md:block" />
          <Flower className="absolute right-[12rem] bottom-3 hidden w-6 md:block" />
          <Mushroom className="absolute right-[9.5rem] bottom-2.5 hidden w-8 md:block" />
          <Whale
            animate="bob"
            className="absolute right-3 bottom-2 w-28 sm:w-36"
          />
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
      <p className="font-hand text-2xl text-ink">{title}</p>
      <ul className="mt-2 space-y-1.5">
        {/* toArray drops links switched off with `cond && <Link>`. */}
        {Children.toArray(children).map((child, index) => (
          <li key={index}>{child}</li>
        ))}
      </ul>
    </nav>
  );
}

import { site } from "@papergenerals/common";
import { Children } from "react";
import { useIntlayer } from "react-intlayer";
import {
  Flower,
  Grass,
  Heart,
  Acorn,
  PaperPlane,
  Whale,
} from "@/components/doodle";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { SiteWordmark } from "./site-wordmark";

const linkClassName =
  "dd-focus font-cute text-[1.0625rem] text-ink-soft transition-colors hover:text-crayon-red";

/**
 * Read when rendering, not at module load: a Worker's clock reads 1970
 * until the first request, which made the server and browser years differ.
 */
function thisYear() {
  return new Date().getFullYear();
}

/** Torn notebook strip at the bottom of every user page. */
export function SiteFooter() {
  const c = useIntlayer("site-layout");
  const currentYear = thisYear();
  return (
    <footer className="relative drop-shadow-[0_-3px_4px_rgb(80_60_30/0.1)]">
      <div className="paper-torn relative overflow-hidden pt-14">
        <div className="container relative mx-auto max-w-7xl px-4 pb-[max(2rem,env(safe-area-inset-bottom))]">
          <div className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-6">
            <div className="col-span-2">
              <LocalizedLink className="group dd-focus inline-flex" to="/">
                <SiteWordmark className="flex items-center gap-2" />
              </LocalizedLink>
              <p className="mt-3 flex max-w-sm items-start gap-2 font-hand text-pencil text-xl leading-relaxed">
                {c.description}
                <Heart className="mt-1 w-6 shrink-0 -rotate-12" />
              </p>
            </div>
            <FooterColumn title={c.footer.start.value}>
              <LocalizedLink className={linkClassName} to="/">
                {c.nav.play}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/ai">
                {c.nav.ai}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/learn">
                {c.nav.learn}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/workshop">
                {c.nav.workshop}
              </LocalizedLink>
            </FooterColumn>
            <FooterColumn title={c.footer.learn.value}>
              <LocalizedLink className={linkClassName} to="/rules/xiangqi">
                {c.footer.rulesXiangqi}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/rules/chess">
                {c.footer.rulesChess}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/checkmates/xiangqi">
                {c.footer.checkmates}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/checkmates/chess">
                {c.footer.chessCheckmates}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/tactics/chess">
                {c.footer.chessTactics}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/puzzles">
                {c.footer.puzzles}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/xiangqi-vs-chess">
                {c.footer.vs}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/games">
                {c.footer.games}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/history-of-chess">
                {c.footer.historyChess}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/history-of-xiangqi">
                {c.footer.historyXiangqi}
              </LocalizedLink>
            </FooterColumn>
            <FooterColumn title={c.footer.families.value}>
              <LocalizedLink className={linkClassName} to="/xiangqi-for-kids">
                {c.footer.kids}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/chess-for-kids">
                {c.footer.chessKids}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/for-parents">
                {c.footer.parents}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/benefits-of-chess">
                {c.footer.benefits}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/printables">
                {c.footer.printables}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/lunar-new-year">
                {c.footer.lunarNewYear}
              </LocalizedLink>
            </FooterColumn>
            <FooterColumn title={c.footer.about.value}>
              <LocalizedLink className={linkClassName} to="/about">
                {c.footer.aboutSite}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/faq">
                {c.footer.faq}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/press">
                {c.footer.press}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/pieces">
                {c.footer.pieces}
              </LocalizedLink>
              {site.billingEnabled && (
                <LocalizedLink className={linkClassName} to="/prices">
                  {c.nav.pricing}
                </LocalizedLink>
              )}
              <LocalizedLink className={linkClassName} to="/feedback">
                {c.nav.feedback}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/privacy">
                {c.footer.privacy}
              </LocalizedLink>
              <LocalizedLink className={linkClassName} to="/terms">
                {c.footer.terms}
              </LocalizedLink>
            </FooterColumn>
          </div>

          <div className="relative mt-10 flex flex-wrap items-end justify-between gap-x-5 gap-y-2 border-[rgb(47_43_58/0.25)] border-t-[1.5px] border-dashed pt-5 text-pencil-muted text-sm">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-cute">
              <span>
                © {currentYear} {site.nameZh} · {site.name}
              </span>
              <span aria-hidden="true">·</span>
              <AuthorLinks label={c.footer.madeBy.value} />
              <span aria-hidden="true">·</span>
              <a className={AUTHOR_LINK} href={`mailto:${site.email}`}>
                <span aria-hidden="true" className="i-hugeicons-mail-01" />
                {site.email}
              </a>
            </p>
            <p className="pr-32 font-hand text-pencil text-xl sm:pr-40 md:pr-64">
              {c.footer.motto}
            </p>
          </div>
        </div>

        <div aria-hidden="true">
          <PaperPlane className="absolute top-8 right-[8%] hidden w-24 -rotate-6 md:block" />
          <Grass className="absolute right-[13.5rem] bottom-3 hidden w-9 md:block" />
          <Flower className="absolute right-[12rem] bottom-3 hidden w-6 md:block" />
          <Acorn className="absolute right-[9.5rem] bottom-2.5 hidden w-8 md:block" />
          <Whale
            animate="bob"
            className="absolute right-3 bottom-2 w-28 sm:w-36"
          />
        </div>
      </div>
    </footer>
  );
}

const AUTHOR_LINK =
  "dd-focus inline-flex items-center gap-1 text-ink-soft underline decoration-dashed underline-offset-4 transition-colors hover:text-crayon-red";

/** 「作者」: the author's X and GitHub (site.authorLinks). */
function AuthorLinks({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span>{label}</span>
      {site.authorLinks.map((link) => (
        <a
          className={AUTHOR_LINK}
          href={link.url}
          key={link.url}
          rel="me noopener noreferrer"
          target="_blank"
        >
          <span
            aria-hidden="true"
            className={
              link.name === "X"
                ? "i-hugeicons-new-twitter"
                : "i-hugeicons-github"
            }
          />
          <span className="sr-only">{link.name} </span>
          {link.handle}
        </a>
      ))}
    </span>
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

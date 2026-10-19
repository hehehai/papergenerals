import { useLocation } from "@tanstack/react-router";
import { getPathWithoutLocale, type Locale } from "intlayer";
import { setLocaleInStorage, useIntlayer, useLocale } from "react-intlayer";
import { Scribble } from "@/components/doodle";
import { cn } from "@/lib/utils";
import { LocalizedLink, type LocalizedTo } from "./localized-link";

/** Each language written in itself; short form for the compact switcher. */
const LANGUAGES: Record<string, { name: string; short: string; lang: string }> =
  {
    zh: { name: "中文", short: "中", lang: "zh-CN" },
    en: { name: "English", short: "EN", lang: "en" },
  };

function useSwitchTargets() {
  const { pathname, search } = useLocation() as {
    pathname: string;
    search: Record<string, unknown>;
  };
  const { availableLocales, locale } = useLocale();
  // Same page in the other language: /about ↔ /en/about (search kept).
  const to = getPathWithoutLocale(pathname) as LocalizedTo;
  return { availableLocales, locale, to, search };
}

/**
 * 中文 / EN switch in pencil: the current language is circled, the other one
 * is a link to the same page in that language. Choosing one also stores it in
 * the INTLAYER_LOCALE cookie, so the next visit to a page without a prefix
 * opens in that language (src/locale-routing.ts).
 *
 * `compact` (phone header): one small button naming the other language.
 */
export function LocaleSwitcher({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const c = useIntlayer("locale-switcher");
  const { availableLocales, locale, to, search } = useSwitchTargets();

  if (compact) {
    const other = availableLocales.find((l) => l !== locale) as Locale;
    const info = LANGUAGES[other];
    return (
      <LocalizedLink
        aria-label={c.switchTo({ language: info.name }).value}
        className={cn(
          "dd-focus inline-flex size-11 items-center justify-center font-cute text-[1.0625rem] text-pencil transition-transform hover:-rotate-6 hover:text-ink",
          className
        )}
        hrefLang={info.lang}
        lang={info.lang}
        locale={other}
        onClick={() => setLocaleInStorage(other)}
        search={search}
        to={to}
      >
        <Scribble color="#9a93a0" seed={`lang-${other}`}>
          {info.short}
        </Scribble>
      </LocalizedLink>
    );
  }

  return (
    <nav
      aria-label={c.label.value}
      className={cn(
        "flex items-center gap-0.5 font-cute text-[1.0625rem]",
        className
      )}
    >
      {availableLocales.map((l, i) => {
        const info = LANGUAGES[l];
        const current = l === locale;
        return (
          <span className="flex items-center" key={l}>
            {i > 0 && (
              <span aria-hidden="true" className="px-0.5 font-hand text-faint">
                /
              </span>
            )}
            {current ? (
              <span
                aria-current="true"
                className="px-1 text-ink"
                lang={info.lang}
              >
                <Scribble seed={`lang-cur-${l}`}>{info.name}</Scribble>
              </span>
            ) : (
              <LocalizedLink
                aria-label={c.switchTo({ language: info.name }).value}
                className="dd-focus px-1.5 py-1 text-pencil transition-colors hover:text-crayon-red"
                hrefLang={info.lang}
                lang={info.lang}
                locale={l}
                onClick={() => setLocaleInStorage(l as Locale)}
                search={search}
                to={to}
              >
                {info.name}
              </LocalizedLink>
            )}
          </span>
        );
      })}
    </nav>
  );
}

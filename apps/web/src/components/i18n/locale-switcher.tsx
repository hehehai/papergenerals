import { useLocation } from "@tanstack/react-router";
import { getPathWithoutLocale, type Locale } from "intlayer";
import { useEffect, useRef, useState } from "react";
import { setLocaleInStorage, useIntlayer, useLocale } from "react-intlayer";
import { Scribble } from "@/components/doodle";
import { isJaSupportedPath } from "@/lib/seo-pages";
import { cn } from "@/lib/utils";
import { LocalizedLink, type LocalizedTo } from "./localized-link";

/** Each language written in itself; short form for the compact switcher. */
const LANGUAGES: Record<string, { name: string; short: string; lang: string }> =
  {
    en: { name: "EN", short: "EN", lang: "en" },
    zh: { name: "中文", short: "中", lang: "zh-CN" },
    ja: { name: "日本語", short: "日", lang: "ja" },
  };

/** Full display names for aria-label and dropdown menu items. */
const FULL_NAMES: Record<string, string> = {
  en: "English",
  zh: "中文",
  ja: "日本語",
};

function useSwitchTargets() {
  const { pathname, search } = useLocation() as {
    pathname: string;
    search: Record<string, unknown>;
  };
  const { availableLocales, locale } = useLocale();
  const bare = getPathWithoutLocale(pathname);
  const targetFor = (targetLocale: string): LocalizedTo => {
    if (targetLocale === "ja" && !isJaSupportedPath(bare)) {
      return "/" as LocalizedTo;
    }
    return bare as LocalizedTo;
  };
  const searchFor = (targetLocale: string) =>
    targetLocale === "ja" && !isJaSupportedPath(bare) ? {} : search;
  return { availableLocales, locale, targetFor, searchFor };
}

/**
 * EN / 中文 / 日本語 switch in pencil: the current language is circled, the
 * others are links to the same page in that language (or `/ja` when switching
 * to Japanese from an untranslated article). Choosing one also stores it in
 * the INTLAYER_LOCALE cookie, so the next visit to a page without a prefix
 * opens in that language (src/locale-routing.ts).
 *
 * `compact` (phone header): one small button opening a hand-drawn menu with
 * all three languages.
 */
export function LocaleSwitcher({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const c = useIntlayer("locale-switcher");
  const { availableLocales, locale, targetFor, searchFor } = useSwitchTargets();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node))
        setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (compact) {
    const current = LANGUAGES[locale] ?? LANGUAGES.en;
    return (
      <div className={cn("relative", className)} ref={wrapRef}>
        <button
          aria-expanded={open}
          aria-haspopup="menu"
          aria-label={c.label.value}
          className="dd-focus inline-flex size-11 cursor-pointer items-center justify-center font-cute text-[1.0625rem] text-pencil transition-transform hover:-rotate-6 hover:text-ink"
          onClick={() => setOpen((v) => !v)}
          type="button"
        >
          <Scribble color="#9a93a0" seed={`lang-${locale}`}>
            {current.short}
          </Scribble>
        </button>
        {open && (
          <div
            className="paper-card dd-wobble-sm absolute right-0 z-50 mt-1 flex min-w-32 flex-col gap-0.5 border-2 border-ink bg-paper-card p-1.5 shadow-[2px_3px_0_rgba(47,43,58,0.14)]"
            role="menu"
          >
            {availableLocales.map((l) => {
              const info = LANGUAGES[l];
              const fullName = FULL_NAMES[l] ?? info.name;
              const isCurrent = l === locale;
              if (isCurrent) {
                return (
                  <span
                    aria-current="true"
                    className="flex items-center justify-between rounded px-2.5 py-1.5 font-cute text-sm text-ink"
                    key={l}
                    lang={info.lang}
                    role="menuitem"
                  >
                    <span>{fullName}</span>
                    <span aria-hidden="true" className="text-crayon-red">
                      ✓
                    </span>
                  </span>
                );
              }
              return (
                <LocalizedLink
                  aria-label={c.switchTo({ language: fullName }).value}
                  className="dd-focus rounded px-2.5 py-1.5 font-cute text-sm text-pencil transition-colors hover:bg-paper-deep hover:text-crayon-red"
                  hrefLang={info.lang}
                  key={l}
                  lang={info.lang}
                  locale={l}
                  onClick={() => {
                    setLocaleInStorage(l as Locale);
                    setOpen(false);
                  }}
                  role="menuitem"
                  search={searchFor(l)}
                  to={targetFor(l)}
                >
                  {fullName}
                </LocalizedLink>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <nav
      aria-label={c.label.value}
      className={cn(
        "flex items-center gap-0.5 font-cute text-[1rem]",
        className
      )}
    >
      {availableLocales.map((l, i) => {
        const info = LANGUAGES[l];
        const fullName = FULL_NAMES[l] ?? info.name;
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
                aria-label={c.switchTo({ language: fullName }).value}
                className="dd-focus px-1 py-1 text-pencil transition-colors hover:text-crayon-red"
                hrefLang={info.lang}
                lang={info.lang}
                locale={l}
                onClick={() => setLocaleInStorage(l as Locale)}
                search={searchFor(l)}
                to={targetFor(l)}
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

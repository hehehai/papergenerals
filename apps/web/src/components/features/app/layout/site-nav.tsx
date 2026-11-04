import type { ComponentProps } from "react";
import { useIntlayer } from "react-intlayer";
import { Underline } from "@/components/doodle";
import {
  LocalizedLink,
  type LocalizedTo,
} from "@/components/i18n/localized-link";

export type NavHref = Extract<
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

export function useMainLinks(): Array<{ href: NavHref; label: string }> {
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

/**
 * The mobile menu's button. The menu itself (site-mobile-nav.tsx: Base UI's
 * dialog) is lazy-loaded and uses this as its trigger; until it is there the
 * header shows this one on its own.
 */
export function SiteMobileNavButton(props: ComponentProps<"button">) {
  const c = useIntlayer("site-layout");
  return (
    <button
      aria-label={c.mobile.open.value}
      className="dd-focus inline-flex size-11 items-center justify-center text-ink transition-transform hover:-rotate-6 lg:hidden"
      type="button"
      {...props}
    >
      <MenuIcon />
    </button>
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

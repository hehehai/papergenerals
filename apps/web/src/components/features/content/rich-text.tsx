/**
 * Paragraphs of the content pages' dictionaries with a little markup:
 * `**bold**` and `[words](/learn/xiangqi?step=horse#x)` (site pages, kept in
 * the reader's language), `[words](https://…)` (other sites, new tab) or
 * `[words](mailto:…)`.
 * The markup itself: src/content/markup.ts.
 */
import type { ReactNode } from "react";
import {
  LocalizedLink,
  type LocalizedTo,
} from "@/components/i18n/localized-link";

import { MARKUP as TOKEN } from "@/content/markup";

export const LINK_CLASS =
  "dd-focus text-crayon-blue underline decoration-dashed underline-offset-4";

function SiteLink({ href, children }: { href: string; children: ReactNode }) {
  const [rest = "", hash] = href.split("#");
  const [path = "/", query] = rest.split("?");
  const search = query
    ? Object.fromEntries(new URLSearchParams(query))
    : undefined;
  return (
    <LocalizedLink
      className={LINK_CLASS}
      hash={hash}
      search={search}
      to={(path || "/") as LocalizedTo}
    >
      {children}
    </LocalizedLink>
  );
}

/** One paragraph's text with its markup rendered. */
export function Rich({ text }: { text: string }) {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(TOKEN)) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const [, bold, words, href] = m;
    if (bold !== undefined)
      out.push(
        <strong className="font-semibold text-ink" key={m.index}>
          {bold}
        </strong>
      );
    else if (href!.startsWith("/") || href!.startsWith("#"))
      out.push(
        href!.startsWith("#") ? (
          <a className={LINK_CLASS} href={href} key={m.index}>
            {words}
          </a>
        ) : (
          <SiteLink href={href!} key={m.index}>
            {words}
          </SiteLink>
        )
      );
    else if (href!.startsWith("mailto:"))
      out.push(
        <a className={LINK_CLASS} href={href} key={m.index}>
          {words}
        </a>
      );
    else
      out.push(
        <a
          className={LINK_CLASS}
          href={href}
          key={m.index}
          rel="noopener noreferrer"
          target="_blank"
        >
          {words}
        </a>
      );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return <>{out}</>;
}

/** Paragraphs (`font-read`, the site's reading face). */
export function Paragraphs({
  items,
  className = "",
}: {
  items: readonly { value: string }[] | readonly string[];
  className?: string;
}) {
  return (
    <>
      {items.map((p, i) => (
        <p
          className={`mt-3 font-read text-[1.05rem] text-ink-soft leading-loose ${className}`}
          key={i}
        >
          <Rich text={typeof p === "string" ? p : p.value} />
        </p>
      ))}
    </>
  );
}

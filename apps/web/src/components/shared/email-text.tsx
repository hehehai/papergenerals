/**
 * A plain dictionary text (privacy, terms, FAQ, about) with the site's
 * contact address (site.email) turned into a `mailto:` link, in the content
 * pages' link style. Other text is left as it is.
 */
import { site } from "@papergenerals/common";
import type { ReactNode } from "react";
import { LINK_CLASS } from "@/components/features/content/rich-text";

export function EmailText({ text }: { text: ReactNode }) {
  // An intlayer node carries its string in `value`.
  const value =
    typeof text === "string"
      ? text
      : text && typeof text === "object" && "value" in text
        ? (text as { value: unknown }).value
        : undefined;
  if (typeof value !== "string" || !value.includes(site.email)) return text;
  const parts = value.split(site.email);
  return parts.flatMap((part, i) =>
    i === 0
      ? [part]
      : [
          <a className={LINK_CLASS} href={`mailto:${site.email}`} key={i}>
            {site.email}
          </a>,
          part,
        ]
  );
}

import { useIntlayer, useLocale } from "react-intlayer";
import { formatDate } from "@/lib/formatters";
import { SEO_PAGES } from "@/lib/seo-pages";
import { cn } from "@/lib/utils";

/**
 * 「最后更新：2026年11月4日」: the page's `lastmod` in SEO_PAGES (the
 * sitemap's date), so the two never disagree. Bump `lastmod` when the
 * page's words change.
 */
export function LastUpdated({
  path,
  className,
}: {
  /** The page's path without the language (`/privacy`). */
  path: string;
  className?: string;
}) {
  const { label } = useIntlayer("last-updated");
  const { locale } = useLocale();
  const day = SEO_PAGES.find((p) => p.path === path)?.lastmod;
  if (!day) return null;
  // A calendar day, not an instant: built in local time so every time zone
  // (server and browser) shows the same date.
  const [y, m, d] = day.split("-").map(Number);
  return (
    <p
      className={cn(
        "font-read text-[0.95rem] text-pencil md:text-base",
        className
      )}
    >
      {label}
      <time dateTime={day}>
        {formatDate(new Date(y!, m! - 1, d!), day, locale)}
      </time>
    </p>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { defaultLocale } from "intlayer";
import { absoluteUrl } from "@/lib/i18n";
import { pageLocales, SEO_PAGES } from "@/lib/seo-pages";

/**
 * /sitemap.xml: every public page (lib/seo-pages.ts) in each supported
 * language — English (no prefix), Chinese (/zh), and Japanese (/ja when
 * `page.ja` is true) — each listing its supported languages as hreflang
 * alternates (+ x-default), with its lastmod.
 */
function sitemap(): string {
  const urls = SEO_PAGES.flatMap((page) => {
    const pageLangs = pageLocales(page);
    const alternates = [
      ...pageLangs.map((l) => [l, absoluteUrl(page.path, l)]),
      ["x-default", absoluteUrl(page.path, defaultLocale)],
    ]
      .map(
        ([lang, href]) =>
          `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}"/>`
      )
      .join("\n");
    return pageLangs.map(
      (locale) => `  <url>
    <loc>${absoluteUrl(page.path, locale)}</loc>
    <lastmod>${page.lastmod}</lastmod>
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority.toFixed(1)}</priority>
${alternates}
  </url>`
    );
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () =>
        new Response(sitemap(), {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        }),
    },
  },
});

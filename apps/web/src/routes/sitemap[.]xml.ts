import { site } from "@papergenerals/common";
import { createFileRoute } from "@tanstack/react-router";
import { generateSitemap } from "intlayer";

/**
 * /sitemap.xml: the public pages, each with its Chinese (no prefix) and
 * English (/en) address linked as hreflang alternates (Intlayer
 * generateSitemap, one <url> per language).
 */
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () =>
        new Response(
          generateSitemap(
            [
              { path: "/", changefreq: "daily", priority: 1.0 },
              { path: "/ai", changefreq: "monthly", priority: 0.8 },
              { path: "/learn", changefreq: "monthly", priority: 0.8 },
              { path: "/learn/xiangqi", changefreq: "monthly", priority: 0.7 },
              { path: "/learn/chess", changefreq: "monthly", priority: 0.7 },
              { path: "/workshop", changefreq: "monthly", priority: 0.8 },
              { path: "/about", changefreq: "monthly", priority: 0.6 },
            ],
            { siteUrl: site.url, entryPerLocale: true }
          ),
          {
            headers: {
              "Content-Type": "application/xml; charset=utf-8",
              "Cache-Control": "public, max-age=3600",
            },
          }
        ),
    },
  },
});

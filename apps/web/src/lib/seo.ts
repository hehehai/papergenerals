import { site } from "@papergenerals/common";
import { defaultLocale } from "intlayer";
import { type AppLocale, absoluteUrl, OG_LOCALE, toLocale } from "@/lib/i18n";
import { isJaSupportedPath } from "@/lib/seo-pages";

/**
 * Page meta (title, description, canonical, hreflang, Open Graph / Twitter
 * cards, robots) — conventions in docs/SEO.md.
 */

const SITE_NAME: Record<AppLocale, string> = {
  zh: site.nameZh,
  en: site.name,
  ja: site.nameJa,
};
/** Title of pages that set none (the home page sets its own). */
const DEFAULT_TITLE: Record<AppLocale, string> = {
  zh: `${site.nameZh} · ${site.siteName}`,
  en: `${site.name} · ${site.nameZh}`,
  ja: `${site.nameJa} · 将棋・チェス・シャンチー`, // i18n-keep: default JA title fallback
};
const DEFAULT_DESCRIPTION: Record<AppLocale, string> = {
  zh: site.descriptionZh,
  en: site.description,
  ja: site.descriptionJa,
};
const SITE_URL = site.url;
const KEYWORDS: Record<AppLocale, string[]> = {
  zh: site.keywordsZh,
  en: site.keywordsEn,
  ja: site.keywordsJa,
};

/**
 * Share pictures (public/images/og/<name>-<locale>.jpg, 1200×630, made from
 * docs/design/og/): one per kind of page and language.
 */
export type OgImage = "home" | "learn" | "ai" | "workshop" | "room";
export const OG_IMAGES: readonly OgImage[] = [
  "home",
  "learn",
  "ai",
  "workshop",
  "room",
];
export const OG_SIZE = { width: 1200, height: 630 } as const;

/** Absolute URL of a share picture. */
export function ogImageUrl(name: OgImage, locale: AppLocale): string {
  return `${SITE_URL}/images/og/${name}-${locale}.jpg`;
}

interface PageMetaOptions {
  /** Language of the page (route param); default en. */
  locale?: string;
  title?: string;
  description?: string;
  keywords?: string[];
  /** Share picture of the page (default: the home picture). */
  og?: OgImage;
  /** Alt text of the share picture (default: the page title). */
  ogAlt?: string;
  /**
   * Path of the page without the locale (`/about`). Adds canonical,
   * og:url and hreflang alternates for every language.
   */
  url?: string;
  type?: "website" | "article";
  /** Keep the page out of search results (rooms, account, 404). */
  noIndex?: boolean;
  /** With noIndex: links may still be followed (the /embed widgets' credit link). */
  follow?: boolean;
  /** The title as is, without « · Paper Generals » (the home page). */
  fullTitle?: boolean;
}

interface MetaTag {
  title?: string;
  name?: string;
  property?: string;
  content?: string;
}

interface LinkTag {
  rel: string;
  href: string;
  hrefLang?: string;
}

interface HeadConfig {
  meta: MetaTag[];
  links: LinkTag[];
}

export function createPageMeta(options: PageMetaOptions = {}): HeadConfig {
  const locale = toLocale(options.locale);
  const {
    title,
    description = DEFAULT_DESCRIPTION[locale],
    keywords = KEYWORDS[locale],
    og = "home",
    url,
    type = "website",
    noIndex = false,
    follow = false,
    fullTitle: asIs = false,
  } = options;
  const siteName = SITE_NAME[locale];
  const fullTitle = !title
    ? DEFAULT_TITLE[locale]
    : asIs
      ? title
      : `${title} · ${siteName}`;
  const image = ogImageUrl(og, locale);
  const imageAlt = options.ogAlt ?? fullTitle;
  const canonicalUrl = url ? absoluteUrl(url, locale) : undefined;
  const supportedLocales: AppLocale[] =
    url && !isJaSupportedPath(url) ? ["en", "zh"] : ["en", "zh", "ja"];
  const alternateLocales = supportedLocales.filter((l) => l !== locale);

  const meta: MetaTag[] = [
    { title: fullTitle },
    { name: "description", content: description },
    { name: "keywords", content: keywords.join(", ") },

    // Open Graph
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:image", content: image },
    { property: "og:image:type", content: "image/jpeg" },
    { property: "og:image:width", content: String(OG_SIZE.width) },
    { property: "og:image:height", content: String(OG_SIZE.height) },
    { property: "og:image:alt", content: imageAlt },
    { property: "og:type", content: type },
    { property: "og:site_name", content: siteName },
    { property: "og:locale", content: OG_LOCALE[locale] },
    ...alternateLocales.map((alt) => ({
      property: "og:locale:alternate",
      content: OG_LOCALE[alt],
    })),

    // Twitter / X card
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: image },
    { name: "twitter:image:alt", content: imageAlt },
  ];

  if (canonicalUrl) {
    meta.push({ property: "og:url", content: canonicalUrl });
  }
  // Public pages (with a url) say so; the root's defaults say nothing.
  if (noIndex)
    meta.push({
      name: "robots",
      content: follow ? "noindex, follow" : "noindex, nofollow",
    });
  else if (url)
    meta.push({
      name: "robots",
      content: "index, follow, max-image-preview:large",
    });

  const links: LinkTag[] = [];
  if (canonicalUrl && url && !noIndex) {
    links.push({ rel: "canonical", href: canonicalUrl });
    links.push(...hreflangLinks(url));
  }

  return { meta, links };
}

/** `<link rel="alternate" hreflang>` for every supported language + x-default (en, no prefix). */
function hreflangLinks(path: string): LinkTag[] {
  const langs: AppLocale[] = isJaSupportedPath(path)
    ? ["en", "zh", "ja"]
    : ["en", "zh"];
  return [
    ...langs.map((l) => ({
      rel: "alternate",
      hrefLang: l,
      href: absoluteUrl(path, l),
    })),
    {
      rel: "alternate",
      hrefLang: "x-default",
      href: absoluteUrl(path, defaultLocale),
    },
  ];
}

/**
 * Title / description (and the share picture's alt) from a page
 * dictionary's `meta` field, for route loaders:
 *
 * ```ts
 * loader: async ({ params }) =>
 *   metaOf(await getIntlayerAsync("about-page", toLocale(params.locale))),
 * staleTime: Number.POSITIVE_INFINITY,
 * head: ({ params, loaderData }) =>
 *   createPageMeta({ locale: params.locale, url: "/about", ...loaderData }),
 * ```
 *
 * (Intlayer's "cached dynamic resolution": the loader pulls only the page's
 * language, `head` stays synchronous.)
 */
export function metaOf(dictionary: {
  meta: { title?: string; description?: string; ogAlt?: string };
}) {
  // Plain strings: loader data is serialized into the page.
  const { title, description, ogAlt } = dictionary.meta;
  return {
    title: title === undefined ? undefined : String(title),
    description: description === undefined ? undefined : String(description),
    ogAlt: ogAlt === undefined ? undefined : String(ogAlt),
  };
}

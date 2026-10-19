import { site } from "@papergenerals/common";
import { defaultLocale, locales } from "intlayer";
import { type AppLocale, absoluteUrl, OG_LOCALE, toLocale } from "@/lib/i18n";

const SITE_NAME: Record<AppLocale, string> = {
  zh: site.nameZh,
  en: site.name,
};
const DEFAULT_TITLE: Record<AppLocale, string> = {
  zh: `${site.nameZh} · ${site.siteName}`,
  en: `${site.name} · Chinese chess and chess doodled on notebook paper`,
};
const DEFAULT_DESCRIPTION: Record<AppLocale, string> = {
  zh: site.descriptionZh,
  en: site.description,
};
const DEFAULT_OG_IMAGE = site.ogImage ?? "/images/og.jpg";
const SITE_URL = site.url;
const DEFAULT_KEYWORDS = site.keywords ?? [];

interface PageMetaOptions {
  /** Language of the page (route param); default zh. */
  locale?: string;
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  /**
   * Path of the page without the locale (`/about`). Adds canonical,
   * og:url and hreflang alternates for every language.
   */
  url?: string;
  type?: "website" | "article";
  noIndex?: boolean;
  /** If true, format as "SiteName · Title" instead of "Title · SiteName" */
  siteNameFirst?: boolean;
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
    keywords = DEFAULT_KEYWORDS,
    image = DEFAULT_OG_IMAGE,
    url,
    type = "website",
    noIndex = false,
    siteNameFirst = false,
  } = options;
  const siteName = SITE_NAME[locale];

  let fullTitle: string;
  if (!title) {
    fullTitle = DEFAULT_TITLE[locale];
  } else if (siteNameFirst) {
    fullTitle = `${siteName} · ${title}`;
  } else {
    fullTitle = `${title} · ${siteName}`;
  }

  const fullImageUrl = image.startsWith("http") ? image : `${SITE_URL}${image}`;
  const canonicalUrl = url ? absoluteUrl(url, locale) : undefined;

  const meta: MetaTag[] = [
    { title: fullTitle },
    { name: "description", content: description },
    { name: "keywords", content: keywords.join(", ") },

    // Open Graph
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:image", content: fullImageUrl },
    { property: "og:type", content: type },
    { property: "og:site_name", content: siteName },
    { property: "og:locale", content: OG_LOCALE[locale] },

    // Twitter Card
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: fullImageUrl },
  ];

  if (canonicalUrl) {
    meta.push({ property: "og:url", content: canonicalUrl });
  }

  if (noIndex) {
    meta.push({ name: "robots", content: "noindex, nofollow" });
  }

  const links: LinkTag[] = [];
  if (canonicalUrl && url) {
    links.push({ rel: "canonical", href: canonicalUrl });
    links.push(...hreflangLinks(url));
  }

  return { meta, links };
}

/** `<link rel="alternate" hreflang>` for every language + x-default (zh). */
export function hreflangLinks(path: string): LinkTag[] {
  return [
    ...(locales as string[]).map((l) => ({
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
 * Title / description from a page dictionary's `meta` field, for route
 * loaders:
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
  meta: { title: string; description?: string };
}) {
  // Plain strings: loader data is serialized into the page.
  const { title, description } = dictionary.meta;
  return {
    title: String(title),
    description: description === undefined ? undefined : String(description),
  };
}

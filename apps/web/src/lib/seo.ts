import { site } from "@papergenerals/common";
const SITE_NAME = site.siteName;
const DEFAULT_TITLE = `${site.nameZh} · ${site.siteName}`;
const DEFAULT_DESCRIPTION = `${site.descriptionZh} ${site.description}`;
const DEFAULT_OG_IMAGE = site.ogImage ?? "/images/og.jpg";
const SITE_URL = site.url;
const DEFAULT_KEYWORDS = site.keywords ?? [];

interface PageMetaOptions {
  title?: string;
  description?: string;
  keywords?: string[];
  image?: string;
  url?: string;
  type?: "website" | "article";
  noIndex?: boolean;
  /** If true, format as "SiteName - Title" instead of "Title - SiteName" */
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
}

interface HeadConfig {
  meta: MetaTag[];
  links: LinkTag[];
}

export function createPageMeta(options: PageMetaOptions = {}): HeadConfig {
  const {
    title,
    description = DEFAULT_DESCRIPTION,
    keywords = DEFAULT_KEYWORDS,
    image = DEFAULT_OG_IMAGE,
    url,
    type = "website",
    noIndex = false,
    siteNameFirst = false,
  } = options;

  let fullTitle: string;
  if (!title) {
    fullTitle = DEFAULT_TITLE;
  } else if (siteNameFirst) {
    fullTitle = `${SITE_NAME} - ${title}`;
  } else {
    fullTitle = `${title} - ${SITE_NAME}`;
  }

  const fullImageUrl = image.startsWith("http") ? image : `${SITE_URL}${image}`;
  const canonicalUrl = url ? `${SITE_URL}${url}` : undefined;

  const meta: MetaTag[] = [
    { title: fullTitle },
    { name: "description", content: description },
    { name: "keywords", content: keywords.join(", ") },

    // Open Graph
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:image", content: fullImageUrl },
    { property: "og:type", content: type },
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:locale", content: "zh_CN" },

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
  if (canonicalUrl) {
    links.push({ rel: "canonical", href: canonicalUrl });
  }

  return { meta, links };
}

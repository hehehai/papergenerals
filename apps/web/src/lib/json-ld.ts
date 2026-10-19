import { site } from "@papergenerals/common";

interface ScriptTag {
  type: string;
  children: string;
}

/**
 * Organization schema for the website
 */
export function createOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.siteName,
    alternateName: site.nameZh,
    url: site.url,
    logo: {
      "@type": "ImageObject",
      url: `${site.url}/images/logo.png`,
    },
    sameAs: [site.githubUrl],
  };
}

/**
 * WebSite schema
 */
export function createWebSiteSchema(locale: "zh" | "en" = "zh") {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.siteName,
    alternateName: site.nameZh,
    url: locale === "en" ? `${site.url}/en` : site.url,
    description: locale === "en" ? site.description : site.descriptionZh,
    inLanguage: locale === "en" ? "en" : "zh-CN",
  };
}

export interface BreadcrumbItem {
  name: string;
  url: string;
}

/**
 * BreadcrumbList schema
 */
export function createBreadcrumbSchema(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${site.url}${item.url}`,
    })),
  };
}

/**
 * Helper to create script tag for head config
 */
export function createJsonLdScript(schema: object): ScriptTag {
  return {
    type: "application/ld+json",
    children: JSON.stringify(schema),
  };
}

/**
 * Structured data (schema.org JSON-LD). Which page carries what: docs/SEO.md.
 * Every text here comes from the page's dictionary, so it is the same as
 * what the page shows (FAQ answers must be visible on the page).
 */
import { site } from "@papergenerals/common";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { OG_SIZE, type OgImage, ogImageUrl } from "@/lib/seo";
import { isJaSupportedPath } from "@/lib/seo-pages";

type Schema = Record<string, unknown>;

const CONTEXT = "https://schema.org";
const ORG_ID = `${site.url}/#organization`;
const PERSON_ID = `${site.url}/#maker`;
const IN_LANGUAGE: Record<AppLocale, string> = {
  zh: "zh-CN",
  en: "en",
  ja: "ja",
};
const FREE = {
  "@type": "Offer",
  price: "0",
  priceCurrency: "USD",
  category: "Free",
  availability: "https://schema.org/InStock",
};

/**
 * A day (YYYY-MM-DD, SEO_PAGES lastmod) as an ISO date-time with a time zone
 * (Google recommends one; else the day is read in Googlebot's zone). The
 * days are the maker's (Beijing time). A full date-time is kept as it is.
 */
export const withTimeZone = (day: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(day) ? `${day}T00:00:00+08:00` : day;

const websiteId = (locale: AppLocale) => `${absoluteUrl("/", locale)}#website`;
const gameId = (locale: AppLocale) => `${absoluteUrl("/", locale)}#game`;

function image(name: OgImage, locale: AppLocale, caption?: string) {
  return {
    "@type": "ImageObject",
    url: ogImageUrl(name, locale),
    width: OG_SIZE.width,
    height: OG_SIZE.height,
    ...(caption && { caption }),
  };
}

/**
 * The person who makes the site (site.maker): the Organization's founder.
 * `url`: the about page's 「作者」 section (/about#maker); `sameAs`: their
 * own pages (GitHub, X); `email`: the site's contact address.
 */
export function personSchema(): Schema {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: site.maker.name,
    url: site.maker.url,
    email: site.email,
    sameAs: site.authorLinks.map((link) => link.url),
  };
}

/**
 * The site (every page, from the root head; one Organization for both
 * languages, so its words are English). `sameAs`: the site's own accounts
 * (site.officialLinks); the maker's personal pages belong to the founder
 * (Person), not to the site. `disambiguatingDescription`: not the mobile
 * game with the same English name (docs/SEO.md §3).
 */
export function organizationSchema(): Schema {
  return {
    "@context": CONTEXT,
    "@type": "Organization",
    "@id": ORG_ID,
    name: site.siteName,
    alternateName: [site.nameZh, site.nameJa],
    url: site.url,
    description: site.summary,
    disambiguatingDescription: site.disambiguation,
    logo: {
      "@type": "ImageObject",
      url: `${site.url}/icons/icon-512.png`,
      width: 512,
      height: 512,
    },
    email: site.email,
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: site.email,
      availableLanguage: ["English", "Chinese", "Japanese"],
    },
    founder: personSchema(),
    sameAs: site.officialLinks.map((link) => link.url),
  };
}

/** The website in one language (every page, from the root head). */
export function websiteSchema(locale: AppLocale): Schema {
  const name =
    locale === "zh" ? site.nameZh : locale === "ja" ? site.nameJa : site.name;
  const alternateName =
    locale === "zh"
      ? site.name
      : locale === "ja"
        ? "Paper Generals / ペーパー・ジェネラルズ"
        : site.nameZh;
  const description =
    locale === "zh"
      ? site.summaryZh
      : locale === "ja"
        ? site.summaryJa
        : site.summary;
  const disambiguation =
    locale === "zh"
      ? site.disambiguationZh
      : locale === "ja"
        ? site.disambiguationJa
        : site.disambiguation;
  return {
    "@context": CONTEXT,
    "@type": "WebSite",
    "@id": websiteId(locale),
    name,
    alternateName,
    url: absoluteUrl("/", locale),
    description,
    disambiguatingDescription: disambiguation,
    inLanguage: IN_LANGUAGE[locale],
    publisher: { "@id": ORG_ID },
  };
}

export interface GameTexts {
  description: string;
  /** Comma-separated (`棋类游戏, 中国象棋, 国际象棋`). */
  genre: string;
  features: string[];
  audience: string;
}

/** The game itself (home page, about page). */
export function videoGameSchema(locale: AppLocale, t: GameTexts): Schema {
  const name =
    locale === "zh" ? site.nameZh : locale === "ja" ? site.nameJa : site.name;
  const alternateName =
    locale === "zh"
      ? site.name
      : locale === "ja"
        ? "Paper Generals / ペーパー・ジェネラルズ"
        : site.nameZh;
  return {
    "@context": CONTEXT,
    "@type": "VideoGame",
    "@id": gameId(locale),
    name,
    alternateName,
    url: absoluteUrl("/", locale),
    description: t.description,
    image: image("home", locale),
    inLanguage: ["zh-CN", "en", "ja"],
    genre: t.genre.split(/,\s*/),
    gamePlatform: ["Web browser", "PWA"],
    applicationCategory: "GameApplication",
    operatingSystem: "Any (web browser: Windows, macOS, Linux, Android, iOS)",
    playMode: ["SinglePlayer", "MultiPlayer"],
    numberOfPlayers: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2 },
    isAccessibleForFree: true,
    offers: FREE,
    featureList: t.features,
    audience: { "@type": "Audience", audienceType: t.audience },
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
  };
}

export interface CourseTexts {
  name: string;
  description: string;
  /** What the course teaches (one item per topic). */
  teaches?: string[];
}

/** A beginner course (/learn, /learn/<game>). */
export function courseSchema(
  variant: "xiangqi" | "chess" | "shogi",
  locale: AppLocale,
  t: CourseTexts
): Schema {
  const url = absoluteUrl(`/learn/${variant}`, locale);
  return {
    "@context": CONTEXT,
    "@type": "Course",
    "@id": `${url}#course`,
    name: t.name,
    description: t.description,
    url,
    inLanguage: IN_LANGUAGE[locale],
    availableLanguage:
      variant === "shogi" ? ["zh-CN", "en", "ja"] : ["zh-CN", "en"],
    ...(t.teaches && { teaches: t.teaches }),
    educationalLevel: "Beginner",
    isAccessibleForFree: true,
    image: image("learn", locale),
    // Inline (not only an @id): validators read the course's provider on
    // its own and want a name.
    provider: {
      "@type": "Organization",
      "@id": ORG_ID,
      name: site.siteName,
      url: site.url,
    },
    offers: FREE,
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Online",
      courseWorkload: "PT1H",
      inLanguage: IN_LANGUAGE[locale],
    },
  };
}

/** The courses of /learn, as a list (Google's course list). */
export function courseListSchema(courses: Schema[]): Schema {
  return {
    "@context": CONTEXT,
    "@type": "ItemList",
    itemListElement: courses.map((course, index) => {
      // (one @context for the whole list)
      const item = { ...course };
      delete item["@context"];
      return { "@type": "ListItem", position: index + 1, item };
    }),
  };
}

/** A FAQ page: only questions and answers shown on the page. */
export function faqSchema(
  locale: AppLocale,
  path: string,
  items: { question: string; answer: string }[]
): Schema {
  return {
    "@context": CONTEXT,
    "@type": "FAQPage",
    "@id": `${absoluteUrl(path, locale)}#faq`,
    inLanguage: IN_LANGUAGE[locale],
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export interface ArticleTexts {
  /** The page's H1. */
  headline: string;
  description: string;
  /** Absolute URLs of the page's pictures (diagrams). */
  images: string[];
  /** YYYY-MM-DD: first published, last changed (SEO_PAGES lastmod). */
  published: string;
  modified: string;
  /** What the article is about (Chess, Xiangqi, players of a game…). */
  about?: Schema[];
  /** Section names (`articleSection`). */
  sections?: string[];
}

/**
 * A content page (rules, checkmates, famous games: docs/内容页开发.md). The
 * author is the maker (the same Person as Organization.founder), the
 * publisher the site.
 */
export function articleSchema(
  locale: AppLocale,
  path: string,
  t: ArticleTexts
): Schema {
  const url = absoluteUrl(path, locale);
  return {
    "@context": CONTEXT,
    "@type": "Article",
    "@id": `${url}#article`,
    headline: t.headline,
    description: t.description,
    url,
    mainEntityOfPage: url,
    inLanguage: IN_LANGUAGE[locale],
    image: [...t.images, ogImageUrl("learn", locale)],
    datePublished: withTimeZone(t.published),
    dateModified: withTimeZone(t.modified),
    author: personSchema(),
    publisher: {
      "@type": "Organization",
      "@id": ORG_ID,
      name: site.siteName,
      url: site.url,
      logo: {
        "@type": "ImageObject",
        url: `${site.url}/icons/icon-512.png`,
      },
    },
    isAccessibleForFree: true,
    isPartOf: { "@id": websiteId(locale) },
    ...(t.about && { about: t.about }),
    ...(t.sections && { articleSection: t.sections }),
  };
}

export interface CollectionTexts {
  /** The page's H1. */
  name: string;
  description: string;
  /** Each file: name, description, the PDF and its preview (site paths). */
  items: {
    name: string;
    description: string;
    file: string;
    image: string;
    /** Printed in one language only (certificates); else both. */
    language?: AppLocale;
  }[];
  modified: string;
}

/**
 * /printables: a CollectionPage whose main entity is the list of files
 * (ItemList of DigitalDocument PDFs, each with its preview picture).
 */
export function collectionPageSchema(
  locale: AppLocale,
  path: string,
  t: CollectionTexts
): Schema[] {
  const url = absoluteUrl(path, locale);
  const listId = `${url}#files`;
  return [
    {
      "@context": CONTEXT,
      "@type": "CollectionPage",
      "@id": `${url}#page`,
      name: t.name,
      description: t.description,
      url,
      inLanguage: IN_LANGUAGE[locale],
      dateModified: withTimeZone(t.modified),
      isPartOf: { "@id": websiteId(locale) },
      publisher: { "@id": ORG_ID },
      mainEntity: { "@id": listId },
    },
    {
      "@context": CONTEXT,
      "@type": "ItemList",
      "@id": listId,
      itemListElement: t.items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "DigitalDocument",
          name: item.name,
          description: item.description,
          url: absoluteUrl(item.file, "en"),
          encodingFormat: "application/pdf",
          image: absoluteUrl(item.image, "en"),
          inLanguage: item.language
            ? IN_LANGUAGE[item.language]
            : ["zh-CN", "en"],
          isAccessibleForFree: true,
          author: { "@id": PERSON_ID },
        },
      })),
    },
  ];
}

/**
 * /pieces: the open Forest piece set's preview pictures, with their
 * license (Google Images "licensable" details: license, acquireLicensePage,
 * creditText, creator, copyrightNotice).
 */
export function licensedImagesSchema(
  locale: AppLocale,
  path: string,
  t: {
    license: string;
    credit: string;
    images: { file: string; caption: string }[];
  }
): Schema[] {
  return t.images.map((img) => ({
    "@context": CONTEXT,
    "@type": "ImageObject",
    contentUrl: absoluteUrl(img.file, "en"),
    caption: img.caption,
    license: t.license,
    acquireLicensePage: absoluteUrl(path, locale),
    creditText: t.credit,
    creator: { "@id": ORG_ID },
    // the maker holds the copyright (Paper Generals is not a company)
    copyrightNotice: `Copyright (c) 2026 ${site.maker.name} (${site.name})`,
    isAccessibleForFree: true,
  }));
}

export interface ArticleListTexts {
  name: string;
  description: string;
  modified: string;
  /** Each article: its title and page (site path). */
  items: { name: string; path: string }[];
}

/**
 * /games: a CollectionPage whose main entity is the list of the famous
 * games' articles (each is a page of its own, with its own Article).
 */
export function articleListSchema(
  locale: AppLocale,
  path: string,
  t: ArticleListTexts
): Schema[] {
  const url = absoluteUrl(path, locale);
  const listId = `${url}#games`;
  return [
    {
      "@context": CONTEXT,
      "@type": "CollectionPage",
      "@id": `${url}#page`,
      name: t.name,
      description: t.description,
      url,
      inLanguage: IN_LANGUAGE[locale],
      dateModified: withTimeZone(t.modified),
      isPartOf: { "@id": websiteId(locale) },
      publisher: { "@id": ORG_ID },
      mainEntity: { "@id": listId },
    },
    {
      "@context": CONTEXT,
      "@type": "ItemList",
      "@id": listId,
      numberOfItems: t.items.length,
      itemListElement: t.items.map((item, index) => {
        // Google's «summary page» list: position, url (and a name) only.
        // Each game's page has its own full Article; a partial copy here
        // (same @id, fewer fields) only made validators complain.
        return {
          "@type": "ListItem",
          position: index + 1,
          url: absoluteUrl(
            item.path,
            locale === "ja" && !isJaSupportedPath(item.path) ? "en" : locale
          ),
          name: item.name,
        };
      }),
    },
  ];
}

export interface LearningResourceTexts {
  /** The page's H1. */
  name: string;
  description: string;
  about: Schema[];
}

/**
 * /puzzles (每日一题): a LearningResource (practice puzzles for beginners,
 * free). No Question parts: a puzzle can't be answered from its words
 * alone, and Google's Q&A markup is for flashcard pages.
 */
export function learningResourceSchema(
  locale: AppLocale,
  path: string,
  t: LearningResourceTexts
): Schema {
  const url = absoluteUrl(path, locale);
  return {
    "@context": CONTEXT,
    "@type": "LearningResource",
    "@id": `${url}#puzzles`,
    name: t.name,
    description: t.description,
    url,
    inLanguage: IN_LANGUAGE[locale],
    educationalLevel: "beginner",
    learningResourceType: "practice puzzles",
    isAccessibleForFree: true,
    isPartOf: { "@id": websiteId(locale) },
    publisher: { "@id": ORG_ID },
    about: t.about,
  };
}

export interface DefinedTermTexts {
  name: string;
  description: string;
  /** Each term: its anchor on the page, its name, other name, explanation (plain text). */
  terms: {
    id: string;
    name: string;
    alternateName?: string;
    description: string;
  }[];
}

/**
 * /chess-terms: the glossary as a DefinedTermSet, each entry a DefinedTerm
 * with its own anchor (`…/chess-terms#zugzwang`). Same words as the page.
 */
export function definedTermSetSchema(
  locale: AppLocale,
  path: string,
  t: DefinedTermTexts
): Schema {
  const url = absoluteUrl(path, locale);
  const setId = `${url}#terms`;
  return {
    "@context": CONTEXT,
    "@type": "DefinedTermSet",
    "@id": setId,
    name: t.name,
    description: t.description,
    url,
    inLanguage: IN_LANGUAGE[locale],
    publisher: { "@id": ORG_ID },
    hasDefinedTerm: t.terms.map((term) => ({
      "@type": "DefinedTerm",
      "@id": `${url}#${term.id}`,
      name: term.name,
      ...(term.alternateName && { alternateName: term.alternateName }),
      description: term.description,
      url: `${url}#${term.id}`,
      inDefinedTermSet: { "@id": setId },
    })),
  };
}

/** A game (Chess, Xiangqi) as the `about` of an article. */
export const gameThing = (variant: "chess" | "xiangqi" | "shogi"): Schema => ({
  "@type": "Thing",
  name:
    variant === "chess"
      ? "Chess"
      : variant === "shogi"
        ? "Shogi (Japanese chess)"
        : "Xiangqi (Chinese chess)",
  sameAs:
    variant === "chess"
      ? "https://en.wikipedia.org/wiki/Chess"
      : variant === "shogi"
        ? "https://en.wikipedia.org/wiki/Shogi"
        : "https://en.wikipedia.org/wiki/Xiangqi",
});

/** Breadcrumbs: `[{ name: "首页", path: "/" }, { name: "学下棋", path: "/learn" }]`. */
export function breadcrumbSchema(
  locale: AppLocale,
  items: { name: string; path: string }[]
): Schema {
  return {
    "@context": CONTEXT,
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path, locale),
    })),
  };
}

/** JSON for a `<script type="application/ld+json">` (`<` escaped). */
export function jsonLdText(schema: Schema | Schema[]): string {
  return JSON.stringify(schema).replace(/</g, "\\u003c");
}

/** A head `scripts` entry. */
export function jsonLdScript(schema: Schema | Schema[]) {
  return { type: "application/ld+json", children: jsonLdText(schema) };
}

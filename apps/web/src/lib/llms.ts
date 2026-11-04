/**
 * /llms.txt and /llms-full.txt (https://llmstxt.org): what the site is, for
 * AI assistants and answer engines. Server only (the two routes).
 *
 * Built from the same dictionaries as the pages (home facts, page
 * summaries, the rules, the FAQ, the about page's facts), so they never say
 * anything the site doesn't. One file for both languages: English first,
 * then 中文 — assistants fetch /llms.txt at the site root only, and one
 * file keeps the two languages' facts together. See docs/SEO.md.
 */
import { site } from "@papergenerals/common";
import { getIntlayer } from "intlayer";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { SEO_PAGES } from "@/lib/seo-pages";

const s = (v: unknown) => String(v);
const url = (path: string, locale: AppLocale) => absoluteUrl(path, locale);

const HEAD = {
  en: getIntlayer("llms", "en"),
  zh: getIntlayer("llms", "zh"),
};

function texts(locale: AppLocale) {
  return {
    home: getIntlayer("home-page", locale),
    about: getIntlayer("about-page", locale),
    faq: getIntlayer("faq-page", locale),
    learn: getIntlayer("learn-page", locale),
    rules: getIntlayer("learn-rules", locale),
    intro: getIntlayer("page-intro", locale),
    workshop: getIntlayer("workshop-page", locale),
    ai: getIntlayer("ai-page", locale),
    privacy: getIntlayer("privacy-page", locale),
    terms: getIntlayer("terms-page", locale),
  };
}

/** The link list of the key pages in one language. */
function pageLinks(locale: AppLocale): string[] {
  const t = texts(locale);
  const h = HEAD[locale];
  const line = (title: unknown, path: string, about: unknown) =>
    `- [${s(title)}](${url(path, locale)}): ${s(about)}`;
  return [
    `## ${h.play}`,
    "",
    line(
      locale === "en" ? site.name : site.nameZh,
      "/",
      t.home.meta.description
    ),
    line(t.intro.ai.title, "/ai", t.ai.meta.description),
    line(t.intro.workshop.title, "/workshop", t.workshop.meta.description),
    "",
    `## ${h.learn}`,
    "",
    line(t.learn.crumbs.learn, "/learn", t.learn.meta.description),
    line(t.learn.chess.title, "/learn/chess", t.learn.chess.description),
    line(t.learn.xiangqi.title, "/learn/xiangqi", t.learn.xiangqi.description),
    "",
    `## ${h.about}`,
    "",
    line(t.faq.title, "/faq", t.faq.meta.description),
    line(t.about.titlePrefix, "/about", t.about.meta.description),
    line(t.privacy.title, "/privacy", t.privacy.meta.description),
    line(t.terms.title, "/terms", t.terms.meta.description),
    ...site.authorLinks.map(
      (link) => `- [${link.name} ${link.handle}](${link.url}): ${s(h.madeBy)}`
    ),
  ];
}

function keyFacts(locale: AppLocale): string[] {
  const t = texts(locale);
  const colon = HEAD[locale].colon;
  return t.about.facts.rows.map(
    (row) => `- ${s(row.label)}${colon}${s(row.value)}`
  );
}

/** /llms.txt */
export function llmsTxt(): string {
  const en = texts("en");
  const zh = texts("zh");
  return [
    `# ${site.name} (${site.nameZh})`,
    "",
    `> ${s(en.faq.groups[0]!.items[0]!.answer)}`,
    "",
    `${HEAD.en.facts}${HEAD.en.colon}`,
    "",
    ...keyFacts("en"),
    "",
    ...pageLinks("en"),
    "",
    `## ${HEAD.en.otherLang} · ${site.nameZh}`,
    "",
    `> ${s(zh.faq.groups[0]!.items[0]!.answer)}`,
    "",
    `${HEAD.zh.facts}${HEAD.zh.colon}`,
    "",
    ...keyFacts("zh"),
    "",
    ...pageLinks("zh").map((l) => (l.startsWith("## ") ? `#${l}` : l)),
    "",
    `## ${HEAD.en.optional}`,
    "",
    `- [llms-full.txt](${site.url}/llms-full.txt): ${HEAD.en.full} · ${HEAD.zh.full}`,
    `- [sitemap.xml](${site.url}/sitemap.xml): ${HEAD.en.sitemap} · ${HEAD.zh.sitemap}`,
    "",
  ].join("\n");
}

function fullText(locale: AppLocale): string[] {
  const t = texts(locale);
  const h = HEAD[locale];
  const colon = h.colon;
  const intro = (
    page: {
      title: unknown;
      lead: unknown;
      sections?: { heading: unknown; paragraphs: unknown[] }[];
    },
    list: unknown[]
  ) => [
    `### ${s(page.title)}`,
    "",
    s(page.lead),
    "",
    ...list.map((p) => `- ${s(p)}`),
    "",
    // the page's own text (the same words as the page, in section order)
    ...(page.sections ?? []).flatMap((sec) => [
      `#### ${s(sec.heading)}`,
      "",
      ...sec.paragraphs.flatMap((p) => [s(p), ""]),
    ]),
  ];
  const rules = (r: {
    name: unknown;
    board: unknown;
    pieces: readonly { name: unknown; move: unknown }[];
    special: unknown;
    win: unknown;
  }) => [
    `### ${s(r.name)}`,
    "",
    s(r.board),
    "",
    `${h.pieces}${colon}`,
    "",
    ...r.pieces.map((p) => `- ${s(p.name)}${colon}${s(p.move)}`),
    "",
    s(r.special),
    "",
    `${h.win}${colon}${s(r.win)}`,
    "",
  ];
  return [
    `> ${s(t.faq.groups[0]!.items[0]!.answer)}`,
    "",
    `## ${s(t.about.facts.title)}`,
    "",
    ...keyFacts(locale),
    "",
    `## ${h.howTo}`,
    "",
    ...t.home.facts.items.map((i) => `- ${s(i.title)}${colon}${s(i.text)}`),
    "",
    ...intro(t.intro.ai, t.intro.ai.points),
    `${url("/ai", locale)}`,
    "",
    ...intro(t.intro.workshop, t.intro.workshop.points),
    `${url("/workshop", locale)}`,
    "",
    `## ${h.courses}`,
    "",
    ...intro(t.intro.chess, t.intro.chess.outline),
    `${url("/learn/chess", locale)}`,
    "",
    ...intro(t.intro.xiangqi, t.intro.xiangqi.outline),
    `${url("/learn/xiangqi", locale)}`,
    "",
    `## ${h.rules}`,
    "",
    `${url("/learn", locale)}#rules`,
    "",
    ...rules(t.rules.chess),
    ...rules(t.rules.xiangqi),
    `## ${h.faq}`,
    "",
    `${url("/faq", locale)}`,
    "",
    ...t.faq.groups.flatMap((g) => [
      `### ${s(g.title)}`,
      "",
      ...g.items.flatMap((i) => [`**${s(i.question)}**`, "", s(i.answer), ""]),
    ]),
  ];
}

/** /llms-full.txt */
export function llmsFullTxt(): string {
  return [
    `# ${site.name} (${site.nameZh})`,
    "",
    `${site.url} · ${HEAD.en.sitemap}: ${site.url}/sitemap.xml`,
    "",
    "Pages:",
    "",
    ...SEO_PAGES.map((p) => `- ${url(p.path, "en")} · ${url(p.path, "zh")}`),
    "",
    "---",
    "",
    "# English",
    "",
    ...fullText("en"),
    "---",
    "",
    "# 中文",
    "",
    ...fullText("zh"),
  ].join("\n");
}

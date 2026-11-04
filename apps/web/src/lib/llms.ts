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
import { boardFromFen, notation, wxfNotation } from "@papergenerals/game";
import { getIntlayer } from "intlayer";
import { plainText } from "@/content/markup";
import { XIANGQI_MATES } from "@/content/checkmates/xiangqi";
import { OPERA_GAME } from "@/content/games/chess/opera-game";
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
    rulesXiangqi: getIntlayer("rules-xiangqi-page", locale),
    rulesChess: getIntlayer("rules-chess-page", locale),
    checkmates: getIntlayer("checkmates-xiangqi-page", locale),
    vs: getIntlayer("xiangqi-vs-chess-page", locale),
    opera: getIntlayer("game-opera-game-page", locale),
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
    `## ${h.guides}`,
    "",
    line(
      t.rulesXiangqi.title,
      "/rules/xiangqi",
      t.rulesXiangqi.meta.description
    ),
    line(t.rulesChess.title, "/rules/chess", t.rulesChess.meta.description),
    line(
      t.checkmates.title,
      "/checkmates/xiangqi",
      t.checkmates.meta.description
    ),
    line(t.vs.title, "/xiangqi-vs-chess", t.vs.meta.description),
    "",
    `## ${h.famous}`,
    "",
    line(t.opera.title, "/games/chess/opera-game", t.opera.meta.description),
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
    `## ${h.articles}`,
    "",
    ...articles(locale),
  ];
}

/** Paragraphs of a content page without their markup. */
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);

/** The content pages in full (rules, checkmates, comparison, famous games). */
function articles(locale: AppLocale): string[] {
  const t = texts(locale);
  const h = HEAD[locale];
  const colon = h.colon;
  const page = (
    title: unknown,
    path: string,
    lead: unknown,
    sections: readonly {
      heading: unknown;
      paragraphs: readonly unknown[];
    }[]
  ) => [
    `### ${s(title)}`,
    "",
    url(path, locale),
    "",
    plainText(s(lead)),
    "",
    ...sections.flatMap((sec) => [
      `#### ${s(sec.heading)}`,
      "",
      ...paras(sec.paragraphs),
    ]),
  ];
  const verdict = (v: { title: unknown; items: readonly unknown[] }) => [
    `#### ${s(v.title)}`,
    "",
    ...v.items.map((i) => `- ${plainText(s(i))}`),
    "",
  ];
  const c = t.checkmates;
  const mates = XIANGQI_MATES.flatMap((m, i) => {
    const p = c.patterns[i]!;
    const { board } = boardFromFen(m.fen);
    const answer =
      locale === "en"
        ? wxfNotation(board, m.solution)
        : notation(board, m.solution);
    return [
      `#### ${i + 1}. ${s(p.name)} (${s(p.other)})`,
      "",
      ...paras(p.paragraphs),
      `${s(c.mistakeLabel)}${colon}${plainText(s(p.mistake))}`,
      "",
      `${s(h.puzzle)}${colon}${s(c.prompt)} FEN: ${m.fen} · ${s(h.answer)}${colon}${answer}`,
      "",
    ];
  });
  const o = t.opera;
  const sanText = OPERA_GAME.san
    .map((san, i) => (i % 2 === 0 ? `${i / 2 + 1}.${san}` : san))
    .join(" ");
  return [
    ...page(
      t.rulesXiangqi.title,
      "/rules/xiangqi",
      t.rulesXiangqi.lead,
      t.rulesXiangqi.sections
    ),
    ...verdict(t.rulesXiangqi.verdict),
    ...page(
      t.rulesChess.title,
      "/rules/chess",
      t.rulesChess.lead,
      t.rulesChess.sections
    ),
    ...verdict(t.rulesChess.verdict),
    ...page(c.title, "/checkmates/xiangqi", c.lead, [c.intro]),
    ...mates,
    `#### ${s(c.spot.heading)}`,
    "",
    ...paras(c.spot.paragraphs),
    ...page(t.vs.title, "/xiangqi-vs-chess", t.vs.lead, []),
    ...t.vs.rows.map(
      (r) =>
        `- ${s(r.topic)}${colon}${s(t.vs.columns.xiangqi)} — ${plainText(s(r.xiangqi))}; ${s(t.vs.columns.chess)} — ${plainText(s(r.chess))}`
    ),
    "",
    ...t.vs.sections.flatMap((sec) => [
      `#### ${s(sec.heading)}`,
      "",
      ...paras(sec.paragraphs),
    ]),
    ...page(o.title, "/games/chess/opera-game", o.lead, o.sections),
    ...o.facts.rows.map((r) => `- ${s(r.label)}${colon}${s(r.value)}`),
    "",
    `#### ${s(h.moves)}`,
    "",
    sanText,
    "",
    ...OPERA_GAME.sources.map((src) => `- ${src.name}: ${src.url}`),
    "",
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

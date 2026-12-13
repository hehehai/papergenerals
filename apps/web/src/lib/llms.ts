/**
 * /llms.txt and /llms-full.txt (https://llmstxt.org): what the site is, for
 * AI assistants and answer engines. Server only (the two routes).
 *
 * Built from the same dictionaries as the pages (home facts, page
 * summaries, the rules, the FAQ, the about page's facts), so they never say
 * anything the site doesn't. The index lists English, 中文 and 日本語; the full
 * articles are in English and 中文 — assistants fetch /llms.txt at the site root only, and one
 * file keeps the two languages' facts together. See docs/SEO.md.
 */
import { getIntlayer } from "intlayer";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { site } from "@papergenerals/common";
import { pageLocales, SEO_PAGES } from "@/lib/seo-pages";
import { gamePath } from "@/content/games";
import {
  chessProdigiesLinks,
  chessProdigiesFull,
} from "./llms-chess-prodigies";
import { historyChessLinks, historyChessFull } from "./llms-history-chess";
import {
  historyXiangqiLinks,
  historyXiangqiFull,
} from "./llms-history-xiangqi";
import { italianGameLinks, italianGameFull } from "./llms-italian-game";
import { juditPolgarLinks, juditPolgarFull } from "./llms-judit-polgar";
import { mikhailTalLinks, mikhailTalFull } from "./llms-mikhail-tal";
import {
  openingsXiangqiLinks,
  openingsXiangqiFull,
} from "./llms-openings-xiangqi";
import { paulMorphyLinks, paulMorphyFull } from "./llms-paul-morphy";
import {
  playersXiangqiLinks,
  playersXiangqiFull,
} from "./llms-players-xiangqi";
import { shogiGuidesLinks, shogiGuidesFull } from "./llms-shogi";
import { strategyLinks, strategyFull } from "./llms-strategy";
import { wcc2026Links, wcc2026Full } from "./llms-wcc-2026";
import { articles } from "./llms-articles";
import { families } from "./llms-families";
import { famousGames, HEAD, type Texts, texts } from "./llms-words";
import { referenceLinks, referenceFull } from "./llms-reference";
import { ruleTopicsLinks, ruleTopicsFull } from "./llms-rule-topics";
import { lineTacticsLinks } from "./llms-tactics";
import {
  piecesBenefitsLinks,
  piecesBenefitsFull,
} from "./llms-pieces-benefits";

/** The link list of the key pages in one language. */
function pageLinks(t: Texts): string[] {
  const { locale, h } = t;
  const reference = referenceLinks(locale);
  const pieces = piecesBenefitsLinks(locale);
  const line = (title: unknown, path: string, about: unknown) =>
    `- [${title}](${absoluteUrl(path, locale)}): ${about}`;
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
    line(t.learn.shogi.title, "/learn/shogi", t.learn.shogi.description),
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
    line(
      t.chessMates.title,
      "/checkmates/chess",
      t.chessMates.meta.description
    ),
    line(
      t.scholars.title,
      "/checkmates/chess/scholars-mate",
      t.scholars.meta.description
    ),
    line(t.krk.title, "/endgames/chess/king-and-rook", t.krk.meta.description),
    line(t.vs.title, "/xiangqi-vs-chess", t.vs.meta.description),
    line(t.tactics.title, "/tactics/chess", t.tactics.meta.description),
    line(t.fork.title, "/tactics/chess/fork", t.fork.meta.description),
    line(t.openings.title, "/openings/chess", t.openings.meta.description),
    line(t.puzzles.title, "/puzzles", t.puzzles.meta.description),
    ...reference.guides,
    ...ruleTopicsLinks(locale),
    ...lineTacticsLinks(locale),
    ...pieces.guides,
    ...historyChessLinks(locale),
    ...historyXiangqiLinks(locale),
    ...strategyLinks(locale),
    ...italianGameLinks(locale),
    ...openingsXiangqiLinks(locale),
    ...wcc2026Links(locale),
    ...chessProdigiesLinks(locale),
    ...juditPolgarLinks(locale),
    ...paulMorphyLinks(locale),
    ...playersXiangqiLinks(locale),
    ...mikhailTalLinks(locale),
    ...shogiGuidesLinks(locale),
    "",
    `## ${h.famous}`,
    "",
    line(t.games.title, "/games", t.games.meta.description),
    ...famousGames(locale).map(({ game: g, words: w }) => {
      return line(w.title, gamePath(g), w.meta.description);
    }),
    "",
    `## ${h.families}`,
    "",
    line(t.kids.title, "/xiangqi-for-kids", t.kids.meta.description),
    line(t.parents.title, "/for-parents", t.parents.meta.description),
    line(t.printables.title, "/printables", t.printables.meta.description),
    line(t.lunar.title, "/lunar-new-year", t.lunar.meta.description),
    ...reference.families,
    ...pieces.families,
    "",
    `## ${h.about}`,
    "",
    line(t.faq.title, "/faq", t.faq.meta.description),
    line(t.about.titlePrefix, "/about", t.about.meta.description),
    line(t.press.title, "/press", t.press.meta.description),
    line(t.pieces.title, "/pieces", t.pieces.meta.description),
    line(t.privacy.title, "/privacy", t.privacy.meta.description),
    line(t.terms.title, "/terms", t.terms.meta.description),
    ...site.authorLinks.map(
      (link) => `- [${link.name} ${link.handle}](${link.url}): ${h.madeBy}`
    ),
    `- [${site.email}](mailto:${site.email}): ${h.email}`,
  ];
}

function keyFacts(t: Texts): string[] {
  const { colon } = t.h;
  return t.about.facts.rows.map((row) => `- ${row.label}${colon}${row.value}`);
}

/** Live Japanese pages only (`SEO_PAGES` with `ja: true`). */
function jaPageLinks(t: Texts): string[] {
  const chessKids = getIntlayer("chess-for-kids-page", "ja");
  const benefits = getIntlayer("benefits-of-chess-page", "ja");
  const h = HEAD.ja;
  const line = (title: unknown, path: string, about: unknown) =>
    `- [${title}](${absoluteUrl(path, "ja")}): ${about}`;
  return [
    `### ${h.play}`,
    "",
    line(site.nameJa, "/", t.home.meta.description),
    line(t.intro.ai.title, "/ai", t.ai.meta.description),
    line(t.intro.workshop.title, "/workshop", t.workshop.meta.description),
    "",
    `### ${h.learn}`,
    "",
    line(t.learn.crumbs.learn, "/learn", t.learn.meta.description),
    line(t.learn.shogi.title, "/learn/shogi", t.learn.shogi.description),
    line(t.puzzles.title, "/puzzles", t.puzzles.meta.description),
    ...shogiGuidesLinks("ja"),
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
    line(
      t.chessMates.title,
      "/checkmates/chess",
      t.chessMates.meta.description
    ),
    line(t.tactics.title, "/tactics/chess", t.tactics.meta.description),
    line(t.vs.title, "/xiangqi-vs-chess", t.vs.meta.description),
    line(t.games.title, "/games", t.games.meta.description),
    ...historyChessLinks("ja"),
    ...historyXiangqiLinks("ja"),
    "",
    `### ${h.families}`,
    "",
    line(t.kids.title, "/xiangqi-for-kids", t.kids.meta.description),
    line(chessKids.title, "/chess-for-kids", chessKids.meta.description),
    line(t.parents.title, "/for-parents", t.parents.meta.description),
    line(benefits.title, "/benefits-of-chess", benefits.meta.description),
    line(t.printables.title, "/printables", t.printables.meta.description),
    line(t.lunar.title, "/lunar-new-year", t.lunar.meta.description),
    "",
    `### ${h.about}`,
    "",
    line(t.about.meta.title, "/about", t.about.meta.description),
    line(t.faq.meta.title, "/faq", t.faq.meta.description),
    line(t.press.title, "/press", t.press.meta.description),
    line(t.pieces.title, "/pieces", t.pieces.meta.description),
    line(t.privacy.meta.title, "/privacy", t.privacy.meta.description),
    line(t.terms.meta.title, "/terms", t.terms.meta.description),
  ];
}

function summary(): string {
  const en = texts("en");
  const zh = texts("zh");
  const ja = texts("ja");
  return [
    `# ${site.name} (${site.nameZh})`,
    "",
    `> ${en.faq.groups[0]!.items[0]!.answer}`,
    "",
    `${HEAD.en.facts}${HEAD.en.colon}`,
    "",
    ...keyFacts(en),
    "",
    ...pageLinks(en),
    "",
    `## ${HEAD.en.otherLang} · ${site.nameZh}`,
    "",
    `> ${zh.faq.groups[0]!.items[0]!.answer}`,
    "",
    `${HEAD.zh.facts}${HEAD.zh.colon}`,
    "",
    ...keyFacts(zh),
    "",
    ...pageLinks(zh).map((l) => (l.startsWith("## ") ? `#${l}` : l)),
    "",
    `## 日本語 · ${site.nameJa}`,
    "",
    `> ${ja.faq.groups[0]!.items[0]!.answer}`,
    "",
    `${HEAD.ja.facts}${HEAD.ja.colon}`,
    "",
    ...keyFacts(ja),
    "",
    ...jaPageLinks(ja),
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
    `### ${page.title}`,
    "",
    String(page.lead),
    "",
    ...list.map((p) => `- ${p}`),
    "",
    // the page's own text (the same words as the page, in section order)
    ...(page.sections ?? []).flatMap((sec) => [
      `#### ${sec.heading}`,
      "",
      ...sec.paragraphs.flatMap((p) => [String(p), ""]),
    ]),
  ];
  const rules = (r: {
    name: unknown;
    board: unknown;
    pieces: readonly { name: unknown; move: unknown }[];
    special: unknown;
    win: unknown;
  }) => [
    `### ${r.name}`,
    "",
    String(r.board),
    "",
    `${h.pieces}${colon}`,
    "",
    ...r.pieces.map((p) => `- ${p.name}${colon}${p.move}`),
    "",
    String(r.special),
    "",
    `${h.win}${colon}${r.win}`,
    "",
  ];
  return [
    `> ${t.faq.groups[0]!.items[0]!.answer}`,
    "",
    `## ${t.about.facts.title}`,
    "",
    ...keyFacts(t),
    "",
    // 作者 (/about#maker): who, why, how it's made, how the chess is checked
    `## ${t.about.maker.title}`,
    "",
    `${absoluteUrl("/about", locale)}#maker`,
    "",
    ...[
      t.about.maker.who,
      t.about.maker.why,
      t.about.maker.how,
      t.about.maker.checks,
    ].flatMap((p) => [String(p), ""]),
    `## ${h.howTo}`,
    "",
    ...t.home.facts.items.map((i) => `- ${i.title}${colon}${i.text}`),
    "",
    ...intro(t.intro.ai, t.intro.ai.points),
    `${absoluteUrl("/ai", locale)}`,
    "",
    ...intro(t.intro.workshop, t.intro.workshop.points),
    `${absoluteUrl("/workshop", locale)}`,
    "",
    `## ${h.courses}`,
    "",
    ...intro(t.intro.chess, t.intro.chess.outline),
    `${absoluteUrl("/learn/chess", locale)}`,
    "",
    ...intro(t.intro.xiangqi, t.intro.xiangqi.outline),
    `${absoluteUrl("/learn/xiangqi", locale)}`,
    "",
    ...intro(t.intro.shogi, t.intro.shogi.outline),
    `${absoluteUrl("/learn/shogi", locale)}`,
    "",
    `## ${h.rules}`,
    "",
    `${absoluteUrl("/learn", locale)}#rules`,
    "",
    ...rules(t.rules.chess),
    ...rules(t.rules.xiangqi),
    `## ${h.faq}`,
    "",
    `${absoluteUrl("/faq", locale)}`,
    "",
    ...t.faq.groups.flatMap((g) => [
      `### ${g.title}`,
      "",
      ...g.items.flatMap((i) => [
        `**${i.question}**`,
        "",
        String(i.answer),
        "",
      ]),
    ]),
    `## ${h.articles}`,
    "",
    ...articles(t),
    ...families(t),
    ...additionalGuides(locale, h.colon),
  ];
}

/** /llms-full.txt */
function fullDocument(): string {
  return [
    `# ${site.name} (${site.nameZh})`,
    "",
    `${site.url} · ${HEAD.en.sitemap}: ${site.url}/sitemap.xml`,
    "",
    "Pages:",
    "",
    ...SEO_PAGES.map(
      (p) =>
        `- ${pageLocales(p)
          .map((l) => absoluteUrl(p.path, l))
          .join(" · ")}`
    ),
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

// Two immutable public documents per worker, built only if requested. Their
// inputs are bundled dictionaries (explicit locales), site data and game
// records. No request, session, user settings or daily puzzle selection.
let summaryText: string | undefined;
let fullDocumentText: string | undefined;

export function llmsTxt(): string {
  return (summaryText ??= summary());
}

export function llmsFullTxt(): string {
  return (fullDocumentText ??= fullDocument());
}

function additionalGuides(locale: AppLocale, colon: string) {
  return [
    ...referenceFull(locale, colon),
    ...ruleTopicsFull(locale, colon),
    ...piecesBenefitsFull(locale, colon),
    ...historyChessFull(locale, colon),
    ...historyXiangqiFull(locale, colon),
    ...strategyFull(locale, colon),
    ...italianGameFull(locale, colon),
    ...openingsXiangqiFull(locale, colon),
    ...wcc2026Full(locale, colon),
    ...chessProdigiesFull(locale, colon),
    ...juditPolgarFull(locale, colon),
    ...paulMorphyFull(locale, colon),
    ...playersXiangqiFull(locale, colon),
    ...mikhailTalFull(locale, colon),
    ...shogiGuidesFull(locale, colon),
  ];
}

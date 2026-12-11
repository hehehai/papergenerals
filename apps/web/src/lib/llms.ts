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
import { CHESS_MATES, STALEMATE_PUZZLE } from "@/content/checkmates/chess";
import { XIANGQI_MATES } from "@/content/checkmates/xiangqi";
import { FAMOUS_GAMES, gamePath } from "@/content/games";
import { gameLabels } from "@/content/games/labels";
import { PAPERS, PRINTABLES, pdfPath } from "@/content/printables";
import { ITALIAN_LINE } from "@/content/openings/chess";
import {
  FORK_PUZZLES,
  TACTIC_IDS,
  TACTIC_PUZZLES,
} from "@/content/tactics/chess";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { pageLocales, SEO_PAGES } from "@/lib/seo-pages";
import { quickText } from "./llms-quick";
import { thirdBatchCFull, thirdBatchCLinks } from "./llms-third-c";
import { fourthBatchAFull, fourthBatchALinks } from "./llms-fourth-a";
import { fourthBatchBFull, fourthBatchBLinks } from "./llms-fourth-b";
import { fourthBatchCFull, fourthBatchCLinks } from "./llms-fourth-c";
import { historyChessFull, historyChessLinks } from "./llms-history-chess";
import { italianGameFull, italianGameLinks } from "./llms-italian-game";
import {
  historyXiangqiFull,
  historyXiangqiLinks,
} from "./llms-history-xiangqi";
import { strategyFull, strategyLinks } from "./llms-strategy";
import {
  openingsXiangqiFull,
  openingsXiangqiLinks,
} from "./llms-openings-xiangqi";
import { wcc2026Full, wcc2026Links } from "./llms-wcc-2026";
import {
  chessProdigiesFull,
  chessProdigiesLinks,
} from "./llms-chess-prodigies";
import { juditPolgarFull, juditPolgarLinks } from "./llms-judit-polgar";
import { paulMorphyFull, paulMorphyLinks } from "./llms-paul-morphy";
import {
  playersXiangqiFull,
  playersXiangqiLinks,
} from "./llms-players-xiangqi";
import { mikhailTalFull, mikhailTalLinks } from "./llms-mikhail-tal";
import { shogiGuidesFull, shogiGuidesLinks } from "./llms-shogi";

const s = (v: unknown) => String(v);
const url = (path: string, locale: AppLocale) => absoluteUrl(path, locale);

/** Each famous game's dictionary (keys must be literal; same shape as the Opera Game's). */
const GAME_WORDS: Record<
  string,
  (locale: AppLocale) => ReturnType<typeof operaWords>
> = {
  "opera-game": operaWords,
  "juzhongmi-horse-sacrifice": (locale) =>
    getIntlayer(
      "game-juzhongmi-horse-sacrifice-page",
      locale
    ) as unknown as ReturnType<typeof operaWords>,
  "li-zhiping-vs-lu-qin": (locale) =>
    getIntlayer(
      "game-li-zhiping-vs-lu-qin-page",
      locale
    ) as unknown as ReturnType<typeof operaWords>,
  "dong-xubin-vs-xu-yinchuan": (locale) =>
    getIntlayer(
      "game-dong-xubin-vs-xu-yinchuan-page",
      locale
    ) as unknown as ReturnType<typeof operaWords>,
  "lasker-thomas": (locale) =>
    getIntlayer("game-lasker-thomas-page", locale) as unknown as ReturnType<
      typeof operaWords
    >,
  "reti-tartakower": (locale) =>
    getIntlayer("game-reti-tartakower-page", locale) as unknown as ReturnType<
      typeof operaWords
    >,
  "legal-trap": (locale) =>
    getIntlayer("game-legal-trap-page", locale) as unknown as ReturnType<
      typeof operaWords
    >,
  "immortal-game": (locale) =>
    getIntlayer("game-immortal-game-page", locale) as unknown as ReturnType<
      typeof operaWords
    >,
  "game-of-the-century": (locale) =>
    getIntlayer(
      "game-game-of-the-century-page",
      locale
    ) as unknown as ReturnType<typeof operaWords>,
};
function operaWords(locale: AppLocale) {
  return getIntlayer("game-opera-game-page", locale);
}
const gameWords = (slug: string, locale: AppLocale) => {
  const words = GAME_WORDS[slug];
  if (!words) throw new Error(`No dictionary for the game ${slug}`);
  return words(locale);
};

const HEAD = {
  en: getIntlayer("llms", "en"),
  zh: getIntlayer("llms", "zh"),
  ja: getIntlayer("llms", "ja"),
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
    games: getIntlayer("games-page", locale),
    kids: getIntlayer("xiangqi-for-kids-page", locale),
    parents: getIntlayer("for-parents-page", locale),
    printables: getIntlayer("printables-page", locale),
    lunar: getIntlayer("lunar-new-year-page", locale),
    puzzles: getIntlayer("puzzles-page", locale),
    press: getIntlayer("press-page", locale),
    pieces: getIntlayer("pieces-page", locale),
    chessMates: getIntlayer("checkmates-chess-page", locale),
    scholars: getIntlayer("checkmates-scholars-mate-page", locale),
    krk: getIntlayer("king-and-rook-page", locale),
    tactics: getIntlayer("tactics-chess-page", locale),
    fork: getIntlayer("tactics-fork-page", locale),
    openings: getIntlayer("openings-chess-page", locale),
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
    ...thirdBatchCLinks(locale).guides,
    ...fourthBatchALinks(locale),
    ...fourthBatchBLinks(locale),
    ...fourthBatchCLinks(locale).guides,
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
    ...FAMOUS_GAMES.map((g) => {
      const w = gameWords(g.slug, locale);
      return line(w.title, gamePath(g), w.meta.description);
    }),
    "",
    `## ${h.families}`,
    "",
    line(t.kids.title, "/xiangqi-for-kids", t.kids.meta.description),
    line(t.parents.title, "/for-parents", t.parents.meta.description),
    line(t.printables.title, "/printables", t.printables.meta.description),
    line(t.lunar.title, "/lunar-new-year", t.lunar.meta.description),
    ...thirdBatchCLinks(locale).families,
    ...fourthBatchCLinks(locale).families,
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
      (link) => `- [${link.name} ${link.handle}](${link.url}): ${s(h.madeBy)}`
    ),
    `- [${site.email}](mailto:${site.email}): ${s(h.email)}`,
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
/** Live Japanese pages only (`SEO_PAGES` with `ja: true`). */
function jaPageLinks(): string[] {
  const t = texts("ja");
  const chessKids = getIntlayer("chess-for-kids-page", "ja");
  const benefits = getIntlayer("benefits-of-chess-page", "ja");
  const h = HEAD.ja;
  const line = (title: unknown, path: string, about: unknown) =>
    `- [${s(title)}](${url(path, "ja")}): ${s(about)}`;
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

export function llmsTxt(): string {
  const en = texts("en");
  const zh = texts("zh");
  const ja = texts("ja");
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
    `## 日本語 · ${site.nameJa}`,
    "",
    `> ${s(ja.faq.groups[0]!.items[0]!.answer)}`,
    "",
    `${HEAD.ja.facts}${HEAD.ja.colon}`,
    "",
    ...keyFacts("ja"),
    "",
    ...jaPageLinks(),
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
    // 作者 (/about#maker): who, why, how it's made, how the chess is checked
    `## ${s(t.about.maker.title)}`,
    "",
    `${url("/about", locale)}#maker`,
    "",
    ...[
      t.about.maker.who,
      t.about.maker.why,
      t.about.maker.how,
      t.about.maker.checks,
    ].flatMap((p) => [s(p), ""]),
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
    ...intro(t.intro.shogi, t.intro.shogi.outline),
    `${url("/learn/shogi", locale)}`,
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
  // 棋子一览 (rules pages): one line per piece
  const pieceTable = (p: {
    heading: unknown;
    columns: { count: unknown; move: unknown; capture: unknown };
    rows: readonly {
      count: string;
      name: unknown;
      move: unknown;
      capture: unknown;
    }[];
  }) => [
    `#### ${s(p.heading)}`,
    "",
    ...p.rows.map(
      (r) =>
        `- ${s(r.name)}${colon}${s(p.columns.count)} ${r.count}; ${s(p.columns.move)}${colon}${s(r.move)}; ${s(p.columns.capture)}${colon}${s(r.capture)}`
    ),
    "",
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
  const games = FAMOUS_GAMES.flatMap((g) => {
    const o = gameWords(g.slug, locale);
    const moves = gameLabels(g, locale)
      .map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}.${m}` : m))
      .join(" ");
    return [
      ...page(o.title, gamePath(g), o.lead, o.sections),
      ...o.facts.rows.map((r) => `- ${s(r.label)}${colon}${s(r.value)}`),
      "",
      `#### ${s(h.moves)}`,
      "",
      moves,
      "",
      ...g.sources.map((src) => `- ${src.name}: ${src.url}`),
      "",
    ];
  });
  return [
    ...page(
      t.rulesXiangqi.title,
      "/rules/xiangqi",
      t.rulesXiangqi.lead,
      t.rulesXiangqi.sections
    ),
    ...pieceTable(t.rulesXiangqi.pieces),
    ...verdict(t.rulesXiangqi.verdict),
    ...quickText(h.quick, t.rulesXiangqi.quick),
    ...page(
      t.rulesChess.title,
      "/rules/chess",
      t.rulesChess.lead,
      t.rulesChess.sections
    ),
    ...pieceTable(t.rulesChess.pieces),
    ...verdict(t.rulesChess.verdict),
    ...quickText(h.quick, t.rulesChess.quick),
    ...page(c.title, "/checkmates/xiangqi", c.lead, [c.intro]),
    ...mates,
    `#### ${s(c.spot.heading)}`,
    "",
    ...paras(c.spot.paragraphs),
    ...chessArticles(locale),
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
    ...chessGuides(locale),
    ...fourthBatchBFull(locale),
    ...page(t.games.title, "/games", t.games.lead, t.games.sections),
    ...games,
    ...families(locale),
  ];
}

/** The chess checkmate and endgame pages in full (third batch, threads/33). */
function chessArticles(locale: AppLocale): string[] {
  const t = texts(locale);
  const h = HEAD[locale];
  const colon = h.colon;
  const head = (title: unknown, path: string, lead: unknown) => [
    `### ${s(title)}`,
    "",
    url(path, locale),
    "",
    plainText(s(lead)),
    "",
  ];
  const section = (heading: unknown, paragraphs: readonly unknown[]) => [
    `#### ${s(heading)}`,
    "",
    ...paras(paragraphs),
  ];
  const m = t.chessMates;
  const sc = t.scholars;
  const k = t.krk;
  return [
    ...head(m.title, "/checkmates/chess", m.lead),
    ...section(m.intro.heading, m.intro.paragraphs),
    ...CHESS_MATES.flatMap((mate, i) => {
      const p = m.patterns[i]!;
      return [
        `#### ${i + 1}. ${s(p.name)} (${s(p.other)})`,
        "",
        ...paras(p.paragraphs),
        `${s(m.mistakeLabel)}${colon}${plainText(s(p.mistake))}`,
        "",
        `${s(h.puzzle)}${colon}${s(m.prompt)} FEN: ${mate.fen} · ${s(h.answer)}${colon}${mate.san}`,
        "",
      ];
    }),
    ...section(m.stalemate.heading, m.stalemate.paragraphs),
    `${s(h.puzzle)}${colon}${s(m.stalemate.tryIntro)} FEN: ${STALEMATE_PUZZLE.fen} · ${s(h.answer)}${colon}${STALEMATE_PUZZLE.san}`,
    "",
    ...section(m.spot.heading, m.spot.paragraphs),
    ...quickText(h.quick, m.quick),
    ...head(sc.title, "/checkmates/chess/scholars-mate", sc.lead),
    ...sc.facts.rows.map((r) => `- ${s(r.label)}${colon}${s(r.value)}`),
    "",
    ...sc.sections.flatMap((sec) => section(sec.heading, sec.paragraphs)),
    ...head(k.title, "/endgames/chess/king-and-rook", k.lead),
    ...k.sections.flatMap((sec) => section(sec.heading, sec.paragraphs)),
  ];
}

/** Chess tactics, forks and openings in full (puzzles with their answers). */
function chessGuides(locale: AppLocale): string[] {
  const t = texts(locale);
  const h = HEAD[locale];
  const colon = h.colon;
  const head = (title: unknown, path: string, lead: unknown) => [
    `### ${s(title)}`,
    "",
    url(path, locale),
    "",
    plainText(s(lead)),
    "",
  ];
  const section = (heading: unknown, paragraphs: readonly unknown[]) => [
    `#### ${s(heading)}`,
    "",
    ...paras(paragraphs),
  ];
  const puzzle = (fen: string, answer: string, prompt: unknown) =>
    `${s(h.puzzle)}${colon}${s(prompt)} FEN: ${fen} · ${s(h.answer)}${colon}${answer}`;
  const c = t.tactics;
  const f = t.fork;
  const o = t.openings;
  return [
    ...head(c.title, "/tactics/chess", c.lead),
    ...section(c.intro.heading, c.intro.paragraphs),
    ...TACTIC_IDS.flatMap((id, i) => {
      const w = c.tactics[i]!;
      const p = TACTIC_PUZZLES[id];
      return [
        ...section(`${i + 1}. ${s(w.name)} (${s(w.other)})`, w.paragraphs),
        `${s(c.spotLabel)}${colon}${plainText(s(w.spot))}`,
        "",
        puzzle(
          p.fen,
          p.answer,
          p.goal === "mate" ? c.promptMate : c.promptPiece
        ),
        "",
      ];
    }),
    ...section(c.find.heading, c.find.paragraphs),
    ...section(c.practice.heading, c.practice.paragraphs),
    ...head(f.title, "/tactics/chess/fork", f.lead),
    ...section(f.what.heading, f.what.paragraphs),
    ...f.kinds.flatMap((k) => section(k.heading, k.paragraphs)),
    ...section(f.others.heading, f.others.paragraphs),
    ...section(f.defend.heading, f.defend.paragraphs),
    `#### ${s(f.puzzlesHeading)}`,
    "",
    ...FORK_PUZZLES.flatMap((p, i) => [
      `${i + 1}. ${s(f.puzzles[i]!.title)} — ${puzzle(p.fen, p.answer, f.prompt)}`,
      "",
    ]),
    ...head(o.title, "/openings/chess", o.lead),
    ...o.sections
      .filter((sec) => sec.id !== "next")
      .flatMap((sec) => [
        ...section(sec.heading, sec.paragraphs),
        ...(sec.id === "white"
          ? [
              ITALIAN_LINE.san
                .map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}.${m}` : m))
                .join(" "),
              "",
              `#### ${s(o.italian.movesTitle)}`,
              "",
              ...o.italian.moves.map((m) => `- ${plainText(s(m))}`),
              "",
            ]
          : []),
      ]),
  ];
}

/** The pages for parents and teachers in full, and the printable files. */
function families(locale: AppLocale): string[] {
  const t = texts(locale);
  const h = HEAD[locale];
  const colon = h.colon;
  const heading = (title: unknown, path: string, lead: unknown) => [
    `### ${s(title)}`,
    "",
    url(path, locale),
    "",
    plainText(s(lead)),
    "",
  ];
  const section = (title: unknown, body: string[]) => [
    `#### ${s(title)}`,
    "",
    ...body,
  ];
  const k = t.kids;
  const p = t.parents;
  const l = t.lunar;
  const pr = t.printables;
  const shown = PRINTABLES.filter((x) => !x.lang || x.lang === locale);
  return [
    ...heading(k.title, "/xiangqi-for-kids", k.lead),
    ...section(k.age.heading, paras(k.age.paragraphs)),
    ...section(k.order.heading, [
      ...paras([k.order.intro]),
      ...k.order.steps.map((x, i) => `${i + 1}. ${plainText(s(x))}`),
      "",
      ...paras([k.order.after]),
    ]),
    ...section(k.puzzle.heading, paras([k.puzzle.intro, k.puzzle.more])),
    ...k.sections.flatMap((sec) => section(sec.heading, paras(sec.paragraphs))),
    ...section(
      k.trouble.heading,
      k.trouble.items.flatMap((x) => [
        `- ${s(x.problem)}${colon}${plainText(s(x.fix))}`,
      ])
    ),
    "",
    ...quickText(h.quick, k.quick),
    ...section(k.next.heading, paras(k.next.paragraphs)),
    ...heading(p.title, "/for-parents", p.lead),
    ...p.sections.flatMap((sec) => section(sec.heading, paras(sec.paragraphs))),
    ...section(p.safety.heading, [
      ...paras([p.safety.intro]),
      ...p.safety.items.map(
        (x) => `- ${s(x.title)}${colon}${plainText(s(x.text))}`
      ),
      "",
    ]),
    ...section(p.parentsCan.heading, [
      ...p.parentsCan.items.map((x) => `- ${plainText(s(x))}`),
      "",
    ]),
    ...section(p.contact.heading, paras(p.contact.paragraphs)),
    ...heading(l.title, "/lunar-new-year", l.lead),
    ...section(l.when.heading, paras(l.when.paragraphs)),
    ...l.activities.items.flatMap((x) => section(x.title, paras(x.paragraphs))),
    ...section(l.classroom.heading, [
      ...paras([l.classroom.intro]),
      `${s(l.classroom.prep.title)}${colon}`,
      ...l.classroom.prep.items.map((x) => `- ${plainText(s(x))}`),
      "",
      ...l.classroom.steps.map(
        (x) => `- ${s(x.time)} · ${s(x.title)}${colon}${plainText(s(x.text))}`
      ),
      "",
      ...paras([l.classroom.tips]),
    ]),
    ...heading(pr.title, "/printables", pr.lead),
    ...section(h.files, [
      ...shown.map((x) => {
        const w =
          pr.items[
            (x.lang ? x.id.slice(0, -3) : x.id) as keyof typeof pr.items
          ];
        const files = PAPERS.map(
          (paper) => `${paper.toUpperCase()} ${site.url}${pdfPath(x.id, paper)}`
        ).join(" · ");
        return `- ${s(w.name)}${colon}${plainText(s(w.text))} (${files})`;
      }),
      "",
    ]),
    ...pr.sections.flatMap((sec) =>
      section(sec.heading, paras(sec.paragraphs))
    ),
    // 每日一题: how it works (the puzzles change every day: not listed).
    ...heading(t.puzzles.title, "/puzzles", t.puzzles.lead),
    ...section(t.puzzles.toc.how, paras(t.puzzles.sections.how)),
    ...section(t.puzzles.toc.levels, paras(t.puzzles.sections.levels)),
    ...section(t.puzzles.toc.sources, paras(t.puzzles.sections.sources)),
    ...section(t.puzzles.toc.record, paras(t.puzzles.sections.record)),
    ...section(t.puzzles.toc.parents, paras(t.puzzles.sections.parents)),
    ...section(t.puzzles.toc.embed, paras(t.puzzles.sections.embed)),
    ...thirdBatchCFull(locale, colon),
    ...fourthBatchAFull(locale, colon),
    ...fourthBatchCFull(locale, colon),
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

/** /llms-full.txt */
export function llmsFullTxt(): string {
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
          .map((l) => url(p.path, l))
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

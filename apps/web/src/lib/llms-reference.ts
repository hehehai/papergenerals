import { getIntlayer } from "intlayer";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { site } from "@papergenerals/common";
import { TERM_CN } from "@/content/chess-terms";
import { CHESS_VALUES, XIANGQI_VALUES } from "@/content/piece-values";
import { PAPERS, pdfPath } from "@/content/printables";
import { quickText } from "./llms-quick";
import { HEAD } from "./llms-words";
import { plain, paras, section, prose, heading } from "./llms-format";

function pageTexts(locale: AppLocale) {
  return {
    values: getIntlayer("piece-values-page", locale),
    terms: getIntlayer("chess-terms-page", locale),
    kids: getIntlayer("chess-for-kids-page", locale),
    cheat: getIntlayer("cheat-sheet-page", locale),
  };
}

export function referenceLinks(locale: AppLocale) {
  const t = pageTexts(locale);
  const line = (title: unknown, path: string, about: unknown) =>
    `- [${title}](${absoluteUrl(path, locale)}): ${about}`;
  return {
    guides: [
      line(t.values.title, "/chess-piece-values", t.values.meta.description),
      line(t.terms.title, "/chess-terms", t.terms.meta.description),
    ],
    families: [
      line(t.kids.title, "/chess-for-kids", t.kids.meta.description),
      line(
        t.cheat.title,
        "/printables/chess-cheat-sheet",
        t.cheat.meta.description
      ),
    ],
  };
}

/** The four pages in full (same words as the pages). */
export function referenceFull(locale: AppLocale, colon: string): string[] {
  const t = pageTexts(locale);
  const v = t.values;
  const k = t.kids;
  const c = t.cheat;
  return [
    ...heading(v, "/chess-piece-values", locale),
    ...section(v.chess.heading, [
      ...CHESS_VALUES.map(
        (x) =>
          `- ${v.chess.names[x.type]}${colon}${x.points ?? String(v.chess.king)} — ${v.chess.why[x.type]}`
      ),
      "",
      ...paras(v.chess.paragraphs),
    ]),
    ...section(
      v.queen.heading,
      v.queen.qa.flatMap((x) => [`**${x.q}**`, "", plain(x.a), ""])
    ),
    ...section(v.xiangqi.heading, [
      ...XIANGQI_VALUES.map(
        (x) =>
          `- ${v.xiangqi.names[x.type]}${colon}${x.points ?? String(v.chess.king)} — ${v.xiangqi.why[x.type]}`
      ),
      "",
      ...paras(v.xiangqi.paragraphs),
    ]),
    ...section(v.compare.heading, [
      ...paras([v.compare.intro]),
      ...v.compare.rows.map(
        (r) =>
          `- ${r.topic}${colon}${v.compare.columns.chess} — ${r.chess}; ${v.compare.columns.xiangqi} — ${r.xiangqi}`
      ),
      "",
      ...paras([v.compare.after]),
    ]),
    ...section(v.trades.heading, [
      ...paras([v.trades.intro]),
      ...Object.values(v.trades.questions).flatMap((q) => [
        `**${q.title}** ${plain(q.prompt)}`,
        "",
        plain(q.answer),
        "",
      ]),
      ...Object.values(v.trades.puzzles).flatMap((q) => [
        `**${q.title}** ${plain(q.prompt)}`,
        "",
        plain(q.explain),
        "",
      ]),
      ...v.trades.quick.map((q) => `- ${plain(q.q)} ${plain(q.a)}`),
      "",
    ]),
    ...v.sections.flatMap(prose),

    ...heading(t.terms, "/chess-terms", locale),
    ...t.terms.items.map(
      (i) =>
        `- **${i.word}**${locale === "zh" ? ` (${TERM_CN[String(i.id)]})` : ""}${colon}${plain(i.text)} ${absoluteUrl("/chess-terms", locale)}#${i.id}`
    ),
    "",
    ...t.terms.sections.flatMap(prose),

    ...heading(k, "/chess-for-kids", locale),
    ...prose(k.age),
    ...section(k.order.heading, [
      ...paras([k.order.intro]),
      ...k.order.steps.map((x, i) => `${i + 1}. ${plain(x)}`),
      "",
      ...paras([k.order.after]),
    ]),
    ...section(k.puzzle.heading, paras([k.puzzle.intro, k.puzzle.more])),
    ...k.sections.flatMap(prose),
    ...section(k.trouble.heading, [
      ...k.trouble.items.map((x) => `- ${x.problem}${colon}${plain(x.fix)}`),
      "",
    ]),
    ...section(k.path.heading, [
      ...paras([k.path.intro]),
      ...k.path.steps.map((x, i) => `${i + 1}. ${plain(x)}`),
      "",
    ]),
    ...quickText(HEAD[locale].quick, k.quick),
    ...prose(k.next),

    ...heading(c, "/printables/chess-cheat-sheet", locale),
    ...(["chess", "xiangqi"] as const).flatMap((g) =>
      section(c[g].heading, [
        plain(c[g].text),
        "",
        ...(["zh", "en"] as const).map(
          (lang) =>
            `- ${lang === "zh" ? "中文" : "English"}: ${PAPERS.map(
              (paper) =>
                `${paper.toUpperCase()} ${site.url}${pdfPath(`${g}-cheat-sheet-${lang}`, paper)}`
            ).join(" · ")}`
        ),
        "",
      ])
    ),
    ...c.sections.flatMap(prose),
  ];
}

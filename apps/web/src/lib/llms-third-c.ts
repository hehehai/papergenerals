/**
 * /llms.txt and /llms-full.txt lines of the third batch's pages C
 * (project threads/35.md): piece values, the chess glossary, chess for
 * kids and the cheat sheets. Kept apart from llms.ts so the batch's
 * threads don't edit the same lines; llms.ts calls these two functions.
 */
import { site } from "@papergenerals/common";
import { getIntlayer } from "intlayer";
import { plainText } from "@/content/markup";
import { TERM_CN } from "@/content/chess-terms";
import { CHESS_VALUES, XIANGQI_VALUES } from "@/content/piece-values";
import { PAPERS, pdfPath } from "@/content/printables";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const url = (path: string, locale: AppLocale) => absoluteUrl(path, locale);
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);

function texts(locale: AppLocale) {
  return {
    values: getIntlayer("piece-values-page", locale),
    terms: getIntlayer("chess-terms-page", locale),
    kids: getIntlayer("chess-for-kids-page", locale),
    cheat: getIntlayer("cheat-sheet-page", locale),
  };
}

/** The link lines: guides (values, terms), families (kids, cheat sheets). */
export function thirdBatchCLinks(locale: AppLocale) {
  const t = texts(locale);
  const line = (title: unknown, path: string, about: unknown) =>
    `- [${s(title)}](${url(path, locale)}): ${s(about)}`;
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
export function thirdBatchCFull(locale: AppLocale, colon: string): string[] {
  const t = texts(locale);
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
  const v = t.values;
  const k = t.kids;
  const c = t.cheat;
  return [
    ...heading(v.title, "/chess-piece-values", v.lead),
    ...section(v.chess.heading, [
      ...CHESS_VALUES.map(
        (x) =>
          `- ${s(v.chess.names[x.type])}${colon}${x.points ?? s(v.chess.king)} — ${s(v.chess.why[x.type])}`
      ),
      "",
      ...paras(v.chess.paragraphs),
    ]),
    ...section(
      v.queen.heading,
      v.queen.qa.flatMap((x) => [`**${s(x.q)}**`, "", plainText(s(x.a)), ""])
    ),
    ...section(v.xiangqi.heading, [
      ...XIANGQI_VALUES.map(
        (x) =>
          `- ${s(v.xiangqi.names[x.type])}${colon}${x.points ?? s(v.chess.king)} — ${s(v.xiangqi.why[x.type])}`
      ),
      "",
      ...paras(v.xiangqi.paragraphs),
    ]),
    ...section(v.compare.heading, [
      ...paras([v.compare.intro]),
      ...v.compare.rows.map(
        (r) =>
          `- ${s(r.topic)}${colon}${s(v.compare.columns.chess)} — ${s(r.chess)}; ${s(v.compare.columns.xiangqi)} — ${s(r.xiangqi)}`
      ),
      "",
      ...paras([v.compare.after]),
    ]),
    ...section(v.trades.heading, [
      ...paras([v.trades.intro]),
      ...Object.values(v.trades.questions).flatMap((q) => [
        `**${s(q.title)}** ${plainText(s(q.prompt))}`,
        "",
        plainText(s(q.answer)),
        "",
      ]),
      ...Object.values(v.trades.puzzles).flatMap((q) => [
        `**${s(q.title)}** ${plainText(s(q.prompt))}`,
        "",
        plainText(s(q.explain)),
        "",
      ]),
      ...v.trades.quick.map(
        (q) => `- ${plainText(s(q.q))} ${plainText(s(q.a))}`
      ),
      "",
    ]),
    ...v.sections.flatMap((sec) => section(sec.heading, paras(sec.paragraphs))),

    ...heading(t.terms.title, "/chess-terms", t.terms.lead),
    ...t.terms.items.map(
      (i) =>
        `- **${s(i.word)}**${locale === "zh" ? ` (${TERM_CN[s(i.id)]})` : ""}${colon}${plainText(s(i.text))} ${url("/chess-terms", locale)}#${s(i.id)}`
    ),
    "",
    ...t.terms.sections.flatMap((sec) =>
      section(sec.heading, paras(sec.paragraphs))
    ),

    ...heading(k.title, "/chess-for-kids", k.lead),
    ...section(k.age.heading, paras(k.age.paragraphs)),
    ...section(k.order.heading, [
      ...paras([k.order.intro]),
      ...k.order.steps.map((x, i) => `${i + 1}. ${plainText(s(x))}`),
      "",
      ...paras([k.order.after]),
    ]),
    ...section(k.puzzle.heading, paras([k.puzzle.intro, k.puzzle.more])),
    ...k.sections.flatMap((sec) => section(sec.heading, paras(sec.paragraphs))),
    ...section(k.trouble.heading, [
      ...k.trouble.items.map(
        (x) => `- ${s(x.problem)}${colon}${plainText(s(x.fix))}`
      ),
      "",
    ]),
    ...section(k.path.heading, [
      ...paras([k.path.intro]),
      ...k.path.steps.map((x, i) => `${i + 1}. ${plainText(s(x))}`),
      "",
    ]),
    ...quickText(getIntlayer("llms", locale).quick, k.quick),
    ...section(k.next.heading, paras(k.next.paragraphs)),

    ...heading(c.title, "/printables/chess-cheat-sheet", c.lead),
    ...(["chess", "xiangqi"] as const).flatMap((g) =>
      section(c[g].heading, [
        plainText(s(c[g].text)),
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
    ...c.sections.flatMap((sec) => section(sec.heading, paras(sec.paragraphs))),
  ];
}

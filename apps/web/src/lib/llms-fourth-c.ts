/**
 * /llms.txt and /llms-full.txt lines of the fourth batch's pages C
 * (project threads/51.md): xiangqi pieces and the benefits of chess. Kept
 * apart from llms.ts so the batch's threads don't edit the same lines;
 * llms.ts calls these two functions.
 */
import { PIECE_NAMES } from "@papergenerals/game";
import { getIntlayer } from "intlayer";
import { doiUrl, STUDIES } from "@/content/benefits";
import { plainText } from "@/content/markup";
import { XIANGQI_VALUES } from "@/content/piece-values";
import { PIECE_NAMES_TABLE } from "@/content/xiangqi-pieces";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const url = (path: string, locale: AppLocale) => absoluteUrl(path, locale);
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);

function texts(locale: AppLocale) {
  return {
    pieces: getIntlayer("xiangqi-pieces-page", locale),
    benefits: getIntlayer("benefits-of-chess-page", locale),
  };
}

/** The link lines: guides (xiangqi pieces), families (benefits of chess). */
export function fourthBatchCLinks(locale: AppLocale) {
  const t = texts(locale);
  const line = (title: unknown, path: string, about: unknown) =>
    `- [${s(title)}](${url(path, locale)}): ${s(about)}`;
  return {
    guides: [
      line(t.pieces.title, "/rules/xiangqi/pieces", t.pieces.meta.description),
    ],
    families: [
      line(
        t.benefits.title,
        "/benefits-of-chess",
        t.benefits.meta.description
      ),
    ],
  };
}

/** The two pages in full (same words as the pages). */
export function fourthBatchCFull(locale: AppLocale, colon: string): string[] {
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
  const p = t.pieces;
  const n = p.names;
  const name = (rec: unknown, type: string) =>
    s((rec as Record<string, unknown>)[type]);
  const b = t.benefits;
  return [
    ...heading(p.title, "/rules/xiangqi/pieces", p.lead),
    ...section(n.heading, [
      ...paras([n.intro]),
      ...PIECE_NAMES_TABLE.map((x) => {
        const r = PIECE_NAMES.r[x.type];
        const k = PIECE_NAMES.b[x.type];
        const chars =
          r === k
            ? `${r} ${x.pinyin.r}`
            : `${r} ${x.pinyin.r} / ${k} ${x.pinyin.b}`;
        return `- ${name(n.short, x.type)}${colon}${chars}; ${name(n.english, x.type)}; ${s(n.columns.count)} ${x.count}; ${s(n.columns.traditional)} ${x.traditional.r} / ${x.traditional.b}; ${s(n.columns.letter)} ${x.wxf}`;
      }),
      "",
      ...paras(n.paragraphs),
    ]),
    ...section(p.redBlack.heading, paras(p.redBlack.paragraphs)),
    ...section(p.moves.heading, [
      ...PIECE_NAMES_TABLE.map(
        (x) =>
          `- ${name(n.short, x.type)}${colon}${name(p.moves.items, x.type)}`
      ),
      "",
      ...paras([p.moves.rhyme, p.moves.after]),
    ]),
    ...section(p.values.heading, [
      ...paras([p.values.intro]),
      ...PIECE_NAMES_TABLE.map((x) => {
        const v = XIANGQI_VALUES.find((y) => y.type === x.type);
        return `- ${name(n.short, x.type)}${colon}${v?.points ?? s(p.values.king)}`;
      }),
      "",
      ...paras(p.values.paragraphs),
    ]),
    ...section(p.board.heading, paras([...p.board.paragraphs, p.board.after])),
    ...section(p.sets.heading, paras(p.sets.paragraphs)),
    ...section(p.puzzle.heading, paras([p.puzzle.intro, p.puzzle.explain])),
    ...quickText(getIntlayer("llms", locale).quick, p.quick),
    ...section(p.sources.heading, paras(p.sources.paragraphs)),
    ...section(p.next.heading, paras(p.next.paragraphs)),

    ...heading(b.title, "/benefits-of-chess", b.lead),
    ...section(b.smarter.heading, paras(b.smarter.paragraphs)),
    ...section(b.math.heading, paras(b.math.paragraphs)),
    ...section(b.evidence.heading, [
      ...paras([b.evidence.intro]),
      ...b.evidence.groups.flatMap((g) => [
        `**${s(g.title)}**`,
        "",
        ...g.items.map((i) => `- ${plainText(s(i))}`),
        "",
      ]),
    ]),
    ...section(b.xiangqi.heading, paras(b.xiangqi.paragraphs)),
    ...section(b.downsides.heading, paras(b.downsides.paragraphs)),
    ...section(b.tips.heading, [
      ...paras([b.tips.intro]),
      ...b.tips.items.map((i) => `- ${plainText(s(i))}`),
      "",
    ]),
    ...quickText(getIntlayer("llms", locale).quick, b.quick),
    ...section(b.sources.heading, [
      ...paras([b.sources.intro]),
      ...STUDIES.map((x) => `- ${x.reference} ${doiUrl(x.doi)}`),
      "",
    ]),
    ...section(b.next.heading, paras(b.next.paragraphs)),
  ];
}

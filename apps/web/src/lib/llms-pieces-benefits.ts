import { getIntlayer } from "intlayer";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { XIANGQI_VALUES } from "@/content/piece-values";
import { PIECE_NAMES } from "@papergenerals/game";
import { doiUrl, STUDIES } from "@/content/benefits";
import { PIECE_NAMES_TABLE } from "@/content/xiangqi-pieces";
import { quickText } from "./llms-quick";
import { HEAD } from "./llms-words";
import { plain, paras, section, prose, heading } from "./llms-format";

function pageTexts(locale: AppLocale) {
  return {
    pieces: getIntlayer("xiangqi-pieces-page", locale),
    benefits: getIntlayer("benefits-of-chess-page", locale),
  };
}

export function piecesBenefitsLinks(locale: AppLocale) {
  const t = pageTexts(locale);
  const line = (title: unknown, path: string, about: unknown) =>
    `- [${title}](${absoluteUrl(path, locale)}): ${about}`;
  return {
    guides: [
      line(t.pieces.title, "/rules/xiangqi/pieces", t.pieces.meta.description),
    ],
    families: [
      line(t.benefits.title, "/benefits-of-chess", t.benefits.meta.description),
    ],
  };
}

/** The two pages in full (same words as the pages). */
export function piecesBenefitsFull(locale: AppLocale, colon: string): string[] {
  const t = pageTexts(locale);
  const p = t.pieces;
  const n = p.names;
  const name = (rec: unknown, type: string) =>
    String((rec as Record<string, unknown>)[type]);
  const b = t.benefits;
  return [
    ...heading(p, "/rules/xiangqi/pieces", locale),
    ...section(n.heading, [
      ...paras([n.intro]),
      ...PIECE_NAMES_TABLE.map((x) => {
        const r = PIECE_NAMES.r[x.type];
        const k = PIECE_NAMES.b[x.type];
        const chars =
          r === k
            ? `${r} ${x.pinyin.r}`
            : `${r} ${x.pinyin.r} / ${k} ${x.pinyin.b}`;
        return `- ${name(n.short, x.type)}${colon}${chars}; ${name(n.english, x.type)}; ${n.columns.count} ${x.count}; ${n.columns.traditional} ${x.traditional.r} / ${x.traditional.b}; ${n.columns.letter} ${x.wxf}`;
      }),
      "",
      ...paras(n.paragraphs),
    ]),
    ...prose(p.redBlack),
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
        return `- ${name(n.short, x.type)}${colon}${v?.points ?? String(p.values.king)}`;
      }),
      "",
      ...paras(p.values.paragraphs),
    ]),
    ...section(p.board.heading, paras([...p.board.paragraphs, p.board.after])),
    ...prose(p.sets),
    ...section(p.puzzle.heading, paras([p.puzzle.intro, p.puzzle.explain])),
    ...quickText(HEAD[locale].quick, p.quick),
    ...prose(p.sources),
    ...prose(p.next),

    ...heading(b, "/benefits-of-chess", locale),
    ...prose(b.smarter),
    ...prose(b.math),
    ...section(b.evidence.heading, [
      ...paras([b.evidence.intro]),
      ...b.evidence.groups.flatMap((g) => [
        `**${g.title}**`,
        "",
        ...g.items.map((i) => `- ${plain(i)}`),
        "",
      ]),
    ]),
    ...prose(b.xiangqi),
    ...prose(b.downsides),
    ...section(b.tips.heading, [
      ...paras([b.tips.intro]),
      ...b.tips.items.map((i) => `- ${plain(i)}`),
      "",
    ]),
    ...quickText(HEAD[locale].quick, b.quick),
    ...section(b.sources.heading, [
      ...paras([b.sources.intro]),
      ...STUDIES.map((x) => `- ${x.reference} ${doiUrl(x.doi)}`),
      "",
    ]),
    ...prose(b.next),
  ];
}

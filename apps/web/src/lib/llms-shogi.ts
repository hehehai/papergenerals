/**
 * /llms.txt and /llms-full.txt lines for /rules/shogi and /shogi-vs-chess
 * (trilingual Phase 2 core Shogi guides).
 */
import { getIntlayer } from "intlayer";
import { plainText } from "@/content/markup";
import { SHOGI_RULE_SOURCES, SHOGI_VS_SOURCES } from "@/content/rules/shogi";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);

/** Link lines for /llms.txt. */
export function shogiGuidesLinks(locale: AppLocale): string[] {
  const rules = getIntlayer("rules-shogi-page", locale);
  const vs = getIntlayer("shogi-vs-chess-page", locale);
  return [
    `- [${s(rules.title)}](${absoluteUrl("/rules/shogi", locale)}): ${s(rules.meta.description)}`,
    `- [${s(vs.title)}](${absoluteUrl("/shogi-vs-chess", locale)}): ${s(vs.meta.description)}`,
  ];
}

/** Full text for /llms-full.txt. */
export function shogiGuidesFull(locale: AppLocale, colon: string): string[] {
  const rules = getIntlayer("rules-shogi-page", locale);
  const vs = getIntlayer("shogi-vs-chess-page", locale);
  const section = (title: unknown, body: string[]) => [
    `#### ${s(title)}`,
    "",
    ...body,
  ];

  return [
    `### ${s(rules.title)}`,
    "",
    absoluteUrl("/rules/shogi", locale),
    "",
    plainText(s(rules.lead)),
    "",
    ...section(
      rules.boardSection.heading,
      paras(rules.boardSection.paragraphs)
    ),
    ...section(rules.pieces.heading, [
      plainText(s(rules.pieces.intro)),
      "",
      ...rules.pieces.rows.map(
        (r) =>
          `- ${s(r.name)} (${s(r.count)})${colon}${s(r.move)} / ${s(r.promoted)}`
      ),
      "",
    ]),
    ...section(rules.promotion.heading, paras(rules.promotion.paragraphs)),
    ...section(rules.drops.heading, paras(rules.drops.paragraphs)),
    ...section(rules.puzzles.heading, [
      plainText(s(rules.puzzles.intro)),
      "",
      `- ${s(rules.puzzles.items.atamakin.title)}${colon}${plainText(s(rules.puzzles.items.atamakin.answer))}`,
      `- ${s(rules.puzzles.items.dragon.title)}${colon}${plainText(s(rules.puzzles.items.dragon.answer))}`,
      "",
    ]),
    ...section(rules.winDraw.heading, [
      ...paras(rules.winDraw.paragraphs),
      `**${s(rules.winDraw.verdict.title)}**`,
      "",
      ...rules.winDraw.verdict.items.map((item) => `- ${plainText(s(item))}`),
      "",
    ]),
    ...quickText(locale, rules.quick),
    ...section(rules.sources.heading, [
      plainText(s(rules.sources.intro)),
      "",
      ...SHOGI_RULE_SOURCES.map(
        (src) => `- ${s(rules.sources.items[src.key])}: ${src.url}`
      ),
      "",
    ]),
    ...section(rules.next.heading, paras(rules.next.paragraphs)),

    `### ${s(vs.title)}`,
    "",
    absoluteUrl("/shogi-vs-chess", locale),
    "",
    plainText(s(vs.lead)),
    "",
    ...section(vs.table.heading, [
      ...vs.table.rows.map(
        (row) =>
          `- ${s(row.topic)}${colon}${s(vs.table.columns.shogi)}: ${plainText(s(row.shogi))} | ${s(vs.table.columns.chess)}: ${plainText(s(row.chess))} | ${s(vs.table.columns.xiangqi)}: ${plainText(s(row.xiangqi))}`
      ),
      "",
    ]),
    ...section(
      vs.differences.heading,
      vs.differences.items.flatMap((item) => [
        `**${s(item.heading)}**`,
        "",
        ...paras(item.paragraphs),
      ])
    ),
    ...section(vs.whichFirst.heading, paras(vs.whichFirst.paragraphs)),
    ...quickText(locale, vs.quick),
    ...section(vs.sources.heading, [
      plainText(s(vs.sources.intro)),
      "",
      ...SHOGI_VS_SOURCES.map(
        (src) => `- ${s(vs.sources.items[src.key])}: ${src.url}`
      ),
      "",
    ]),
  ];
}

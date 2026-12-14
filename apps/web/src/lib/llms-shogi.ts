import { getIntlayer } from "intlayer";
import { type AppLocale } from "@/lib/i18n";
import { SHOGI_RULE_SOURCES, SHOGI_VS_SOURCES } from "@/content/rules/shogi";
import { quickText } from "./llms-quick";
import { plain, paras, section, prose, heading, link } from "./llms-format";

/** Link lines for /llms.txt. */
export function shogiGuidesLinks(locale: AppLocale): string[] {
  const rules = getIntlayer("rules-shogi-page", locale);
  const vs = getIntlayer("shogi-vs-chess-page", locale);
  return [
    link(rules, "/rules/shogi", locale),
    link(vs, "/shogi-vs-chess", locale),
  ];
}

/** Full text for /llms-full.txt. */
export function shogiGuidesFull(locale: AppLocale, colon: string): string[] {
  const rules = getIntlayer("rules-shogi-page", locale);
  const vs = getIntlayer("shogi-vs-chess-page", locale);

  return [
    ...heading(rules, "/rules/shogi", locale),
    ...prose(rules.boardSection),
    ...section(rules.pieces.heading, [
      plain(rules.pieces.intro),
      "",
      ...rules.pieces.rows.map(
        (r) => `- ${r.name} (${r.count})${colon}${r.move} / ${r.promoted}`
      ),
      "",
    ]),
    ...prose(rules.promotion),
    ...prose(rules.drops),
    ...section(rules.puzzles.heading, [
      plain(rules.puzzles.intro),
      "",
      `- ${rules.puzzles.items.atamakin.title}${colon}${plain(rules.puzzles.items.atamakin.answer)}`,
      `- ${rules.puzzles.items.dragon.title}${colon}${plain(rules.puzzles.items.dragon.answer)}`,
      "",
    ]),
    ...section(rules.winDraw.heading, [
      ...paras(rules.winDraw.paragraphs),
      `**${rules.winDraw.verdict.title}**`,
      "",
      ...rules.winDraw.verdict.items.map((item) => `- ${plain(item)}`),
      "",
    ]),
    ...quickText(locale, rules.quick),
    ...section(rules.sources.heading, [
      plain(rules.sources.intro),
      "",
      ...SHOGI_RULE_SOURCES.map(
        (src) => `- ${rules.sources.items[src.key]}: ${src.url}`
      ),
      "",
    ]),
    ...prose(rules.next),

    ...heading(vs, "/shogi-vs-chess", locale),
    ...section(vs.table.heading, [
      ...vs.table.rows.map(
        (row) =>
          `- ${row.topic}${colon}${vs.table.columns.shogi}: ${plain(row.shogi)} | ${vs.table.columns.chess}: ${plain(row.chess)} | ${vs.table.columns.xiangqi}: ${plain(row.xiangqi)}`
      ),
      "",
    ]),
    ...section(
      vs.differences.heading,
      vs.differences.items.flatMap((item) => [
        `**${item.heading}**`,
        "",
        ...paras(item.paragraphs),
      ])
    ),
    ...prose(vs.whichFirst),
    ...quickText(locale, vs.quick),
    ...section(vs.sources.heading, [
      plain(vs.sources.intro),
      "",
      ...SHOGI_VS_SOURCES.map(
        (src) => `- ${vs.sources.items[src.key]}: ${src.url}`
      ),
      "",
    ]),
  ];
}

/**
 * /llms.txt and /llms-full.txt lines of /players/xiangqi-masters (threads/74.md).
 * Kept in its own file so parallel player-page threads don't edit the same lines.
 */
import { getIntlayer } from "intlayer";
import { plainText } from "@/content/markup";
import { MASTER_CARDS } from "@/content/xiangqi-masters";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const PATH = "/players/xiangqi-masters";
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);

/** The link line (guides). */
export function playersXiangqiLinks(locale: AppLocale): string[] {
  const t = getIntlayer("xiangqi-masters-page", locale);
  return [
    `- [${s(t.title)}](${absoluteUrl(PATH, locale)}): ${s(t.meta.description)}`,
  ];
}

/** The page in full (same words as the page). */
export function playersXiangqiFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("xiangqi-masters-page", locale);
  const section = (title: unknown, body: string[]) => [
    `#### ${s(title)}`,
    "",
    ...body,
  ];
  const items = t.roster.items as unknown as Record<
    string,
    { tag: unknown; name: unknown; blurb: unknown }
  >;
  return [
    `### ${s(t.title)}`,
    "",
    absoluteUrl(PATH, locale),
    "",
    plainText(s(t.lead)),
    "",
    ...section(t.roster.heading, [
      ...MASTER_CARDS.map((card) => {
        const w = items[card.id]!;
        return `- ${s(w.name)} (${s(w.tag)})${colon}${plainText(s(w.blurb))}`;
      }),
      "",
    ]),
    ...section(t.grandmaster.heading, paras(t.grandmaster.paragraphs)),
    ...section(t.yang.heading, paras(t.yang.paragraphs)),
    ...section(t.hu.heading, paras(t.hu.paragraphs)),
    ...section(t.lu.heading, paras(t.lu.paragraphs)),
    ...section(t.xu.heading, paras(t.xu.paragraphs)),
    ...section(t.tang.heading, paras(t.tang.paragraphs)),
    ...section(t.wang.heading, paras(t.wang.paragraphs)),
    ...section(t.world2025.heading, paras(t.world2025.paragraphs)),
    ...section(t.game.heading, [
      ...paras([t.game.intro]),
      ...t.game.highlights.map((h) => `- ${plainText(s(h))}`),
      "",
    ]),
    ...section(
      t.puzzles.heading,
      paras([t.puzzles.intro, t.puzzles.p1.prompt, t.puzzles.p2.prompt])
    ),
    ...quickText(getIntlayer("llms", locale).quick, t.quick),
    ...section(t.sources.heading, [
      ...paras([t.sources.intro]),
      ...t.sources.groups.flatMap((g) => [
        `**${s(g.title)}**`,
        "",
        ...g.items.map((i) => `- ${s(i)}`),
        "",
      ]),
    ]),
    ...section(t.next.heading, paras(t.next.paragraphs)),
  ];
}

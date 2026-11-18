/**
 * /llms.txt and /llms-full.txt lines of the history of xiangqi (project
 * threads/58.md). Kept apart from llms.ts so the two history threads don't
 * edit the same lines; llms.ts calls these two functions.
 */
import { getIntlayer } from "intlayer";
import { plainText } from "@/content/markup";
import { TIMELINE } from "@/content/history-xiangqi";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const PATH = "/history-of-xiangqi";
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);

/** The link line (guides). */
export function historyXiangqiLinks(locale: AppLocale): string[] {
  const t = getIntlayer("history-xiangqi-page", locale);
  return [
    `- [${s(t.title)}](${absoluteUrl(PATH, locale)}): ${s(t.meta.description)}`,
  ];
}

/** The page in full (same words as the page). */
export function historyXiangqiFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("history-xiangqi-page", locale);
  const section = (title: unknown, body: string[]) => [
    `#### ${s(title)}`,
    "",
    ...body,
  ];
  const items = t.timeline.items as unknown as Record<
    string,
    { when: unknown; title: unknown; text: unknown }
  >;
  return [
    `### ${s(t.title)}`,
    "",
    absoluteUrl(PATH, locale),
    "",
    plainText(s(t.lead)),
    "",
    ...section(t.timeline.heading, [
      ...TIMELINE.map((stop) => {
        const w = items[stop.id]!;
        return `- ${s(w.when)}${colon}${s(w.title)}. ${plainText(s(w.text))}`;
      }),
      "",
    ]),
    ...section(t.name.heading, paras(t.name.paragraphs)),
    ...section(t.early.heading, paras(t.early.paragraphs)),
    ...section(t.tang.heading, paras(t.tang.paragraphs)),
    ...section(t.song.heading, paras(t.song.paragraphs)),
    ...section(t.books.heading, paras(t.books.paragraphs)),
    ...section(t.river.heading, paras(t.river.paragraphs)),
    ...section(t.related.heading, paras(t.related.paragraphs)),
    ...section(t.modern.heading, paras(t.modern.paragraphs)),
    ...section(
      t.fun.heading,
      t.fun.items.flatMap((i) => [
        `**${s(i.title)}** ${plainText(s(i.text))}`,
        "",
      ])
    ),
    ...section(t.puzzle.heading, paras([t.puzzle.intro, t.puzzle.hint])),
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

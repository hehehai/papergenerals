/**
 * /llms.txt and /llms-full.txt lines of /history-of-chess (project
 * threads/57.md). Kept apart from llms.ts so the two history threads don't
 * edit the same lines; llms.ts calls these two functions.
 */
import { getIntlayer } from "intlayer";
import {
  HISTORY_CHESS_SOURCES,
  LOVE_GAME,
  LOVE_PUZZLE,
  TIMELINE,
} from "@/content/history-chess";
import { plainText } from "@/content/markup";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const PATH = "/history-of-chess";
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);

/** The link line (with the guides). */
export function historyChessLinks(locale: AppLocale): string[] {
  const t = getIntlayer("history-chess-page", locale);
  return [
    `- [${s(t.title)}](${absoluteUrl(PATH, locale)}): ${s(t.meta.description)}`,
  ];
}

/** The page in full (same words as the page). */
export function historyChessFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("history-chess-page", locale);
  const section = (title: unknown, body: string[]) => [
    `#### ${s(title)}`,
    "",
    ...body,
  ];
  const items = t.timeline.items as unknown as Record<
    string,
    { when: unknown; title: unknown; text: unknown }
  >;
  const figs = t.oldPieces.figures as unknown as Record<
    string,
    { caption: unknown }
  >;
  const m = t.madQueen;
  // The game in move-number form: 1. e4 d5 2. exd5 …
  const moves = LOVE_GAME.san
    .map((san, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${san}` : san))
    .join(" ");
  return [
    `### ${s(t.title)}`,
    "",
    absoluteUrl(PATH, locale),
    "",
    plainText(s(t.lead)),
    "",
    ...section(t.timeline.heading, [
      ...paras([t.timeline.intro]),
      ...TIMELINE.map((e) => {
        const w = items[e.id]!;
        return `- ${s(w.when)}${colon}${s(w.title)}. ${s(w.text)}`;
      }),
      "",
    ]),
    ...section(t.origin.heading, [
      ...paras(t.origin.paragraphs),
      `**${s(t.origin.legendTitle)}**`,
      "",
      ...paras(t.origin.legend),
    ]),
    ...section(t.persia.heading, paras(t.persia.paragraphs)),
    ...section(t.europe.heading, paras(t.europe.paragraphs)),
    ...section(t.oldPieces.heading, [
      ...paras([t.oldPieces.intro]),
      ...Object.values(figs).map((f) => `- ${s(f.caption)}`),
      "",
      ...paras(t.oldPieces.paragraphs),
    ]),
    ...section(m.heading, [
      ...paras(m.paragraphs),
      `${s(m.replayCaption)}${colon}${moves}`,
      "",
      `**${s(m.puzzle.prompt)}**`,
      "",
      ...paras([m.puzzle.intro]),
      `${s(t.answerLabel)}${colon}21. ${LOVE_PUZZLE.san}`,
      "",
      ...paras([m.puzzle.more, ...m.after]),
    ]),
    ...section(t.rules.heading, paras(t.rules.paragraphs)),
    ...section(t.champions.heading, paras(t.champions.paragraphs)),
    ...section(t.computers.heading, paras(t.computers.paragraphs)),
    ...section(t.facts.heading, [
      ...t.facts.items.map((i) => `- ${plainText(s(i))}`),
      "",
    ]),
    ...section(t.cousins.heading, paras(t.cousins.paragraphs)),
    ...quickText(getIntlayer("llms", locale).quick, t.quick),
    ...section(t.sources.heading, [
      ...paras([t.sources.intro]),
      ...HISTORY_CHESS_SOURCES.map((x) => `- ${x.text} ${x.url}`),
      "",
    ]),
    ...section(t.next.heading, paras(t.next.paragraphs)),
  ];
}

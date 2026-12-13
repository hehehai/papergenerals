import { getIntlayer } from "intlayer";
import { type AppLocale } from "@/lib/i18n";
import {
  HISTORY_CHESS_SOURCES,
  LOVE_GAME,
  LOVE_PUZZLE,
} from "@/content/history-chess";
import { TIMELINE } from "@/content/history-chess";
import { quickText } from "./llms-quick";
import { HEAD } from "./llms-words";
import {
  plain,
  paras,
  section,
  prose,
  heading,
  link,
  numbered,
} from "./llms-format";

const PATH = "/history-of-chess";

export function historyChessLinks(locale: AppLocale): string[] {
  const t = getIntlayer("history-chess-page", locale);
  return [link(t, PATH, locale)];
}

export function historyChessFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("history-chess-page", locale);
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
  const moves = numbered(LOVE_GAME.san);
  return [
    ...heading(t, PATH, locale),
    ...section(t.timeline.heading, [
      ...paras([t.timeline.intro]),
      ...TIMELINE.map((e) => {
        const w = items[e.id]!;
        return `- ${w.when}${colon}${w.title}. ${w.text}`;
      }),
      "",
    ]),
    ...section(t.origin.heading, [
      ...paras(t.origin.paragraphs),
      `**${t.origin.legendTitle}**`,
      "",
      ...paras(t.origin.legend),
    ]),
    ...prose(t.persia),
    ...prose(t.europe),
    ...section(t.oldPieces.heading, [
      ...paras([t.oldPieces.intro]),
      ...Object.values(figs).map((f) => `- ${f.caption}`),
      "",
      ...paras(t.oldPieces.paragraphs),
    ]),
    ...section(m.heading, [
      ...paras(m.paragraphs),
      `${m.replayCaption}${colon}${moves}`,
      "",
      `**${m.puzzle.prompt}**`,
      "",
      ...paras([m.puzzle.intro]),
      `${t.answerLabel}${colon}21. ${LOVE_PUZZLE.san}`,
      "",
      ...paras([m.puzzle.more, ...m.after]),
    ]),
    ...prose(t.rules),
    ...prose(t.champions),
    ...prose(t.computers),
    ...section(t.facts.heading, [
      ...t.facts.items.map((i) => `- ${plain(i)}`),
      "",
    ]),
    ...prose(t.cousins),
    ...quickText(HEAD[locale].quick, t.quick),
    ...section(t.sources.heading, [
      ...paras([t.sources.intro]),
      ...HISTORY_CHESS_SOURCES.map((x) => `- ${x.text} ${x.url}`),
      "",
    ]),
    ...prose(t.next),
  ];
}

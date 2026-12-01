/**
 * /llms.txt and /llms-full.txt lines of /players/world-chess-championship-2026
 * (project threads/72.md). Kept apart from llms.ts so parallel threads don't
 * edit the same lines; llms.ts calls these two functions.
 */
import { getIntlayer } from "intlayer";
import { plainText } from "@/content/markup";
import {
  GAME6,
  GAME6_PUZZLE,
  MATCH_STATUS,
  WCC2026_SOURCES,
} from "@/content/players/wcc-2026";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const PATH = "/players/world-chess-championship-2026";
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);

/** The link line for /llms.txt. */
export function wcc2026Links(locale: AppLocale): string[] {
  const t = getIntlayer("wcc-2026-page", locale);
  return [
    `- [${s(t.title)}](${absoluteUrl(PATH, locale)}): ${s(t.meta.description)}`,
  ];
}

/** The page in full for /llms-full.txt. */
export function wcc2026Full(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("wcc-2026-page", locale);
  const section = (title: unknown, body: string[]) => [
    `#### ${s(title)}`,
    "",
    ...body,
  ];
  const moves = GAME6.san
    .map((san, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${san}` : san))
    .join(" ");

  return [
    `### ${s(t.title)}`,
    "",
    absoluteUrl(PATH, locale),
    "",
    plainText(s(t.lead)),
    "",
    `**${s(t.statusBox.title)}**`,
    "",
    ...paras(t.statusBox.paragraphs),
    ...section(t.scoreboard.heading, [
      ...paras([t.scoreboard.intro]),
      `- ${s(t.scoreboard.sindarovName)}${colon}${MATCH_STATUS.score.sindarov}`,
      `- ${s(t.scoreboard.gukeshName)}${colon}${MATCH_STATUS.score.gukesh}`,
      `- ${s(t.scoreboard.targetNote)}`,
      "",
      ...paras([t.scoreboard.funFact, t.scoreboard.scheduleNote]),
    ]),
    ...section(t.howItWorks.heading, paras(t.howItWorks.paragraphs)),
    ...section(t.players.heading, [
      ...paras([t.players.intro]),
      `**${s(t.players.cards.gukesh.name)}** (${s(t.players.cards.gukesh.role)})`,
      "",
      ...t.players.cards.gukesh.facts.map((f) => `- ${s(f)}`),
      "",
      ...paras(t.players.cards.gukesh.story),
      `**${s(t.players.cards.sindarov.name)}** (${s(t.players.cards.sindarov.role)})`,
      "",
      ...t.players.cards.sindarov.facts.map((f) => `- ${s(f)}`),
      "",
      ...paras(t.players.cards.sindarov.story),
    ]),
    ...section(t.game6.heading, [
      ...paras(t.game6.paragraphs),
      `- ${s(t.game6.sacrificeFigure.caption)}`,
      "",
      ...paras([t.game6.replayIntro]),
      `${plainText(s(t.game6.replayCaption))}${colon}${moves}`,
      "",
      `**${s(t.game6.notesHeading)}**`,
      "",
      ...t.game6.notes.map((n) => `- ${plainText(s(n))}`),
      "",
    ]),
    ...section(t.tryIt.heading, [
      `**${s(t.tryIt.prompt)}**`,
      "",
      ...paras([t.tryIt.intro]),
      `${s(t.tryIt.answerLabel)}${colon}${GAME6_PUZZLE.answer}`,
      "",
      ...paras([t.tryIt.after]),
    ]),
    ...quickText(getIntlayer("llms", locale).quick, t.quick),
    ...section(t.sources.heading, [
      ...paras([t.sources.intro]),
      ...WCC2026_SOURCES.map((src) => `- ${src.text}: ${src.url}`),
      "",
    ]),
  ];
}

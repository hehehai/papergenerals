import { getIntlayer } from "intlayer";
import { type AppLocale } from "@/lib/i18n";
import {
  GAME6,
  GAME6_PUZZLE,
  MATCH_STATUS,
  WCC2026_SOURCES,
} from "@/content/players/wcc-2026";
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

const PATH = "/players/world-chess-championship-2026";

export function wcc2026Links(locale: AppLocale): string[] {
  const t = getIntlayer("wcc-2026-page", locale);
  return [link(t, PATH, locale)];
}

export function wcc2026Full(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("wcc-2026-page", locale);
  const moves = numbered(GAME6.san);

  return [
    ...heading(t, PATH, locale),
    `**${t.statusBox.title}**`,
    "",
    ...paras(t.statusBox.paragraphs),
    ...section(t.scoreboard.heading, [
      ...paras([t.scoreboard.intro]),
      `- ${t.scoreboard.sindarovName}${colon}${MATCH_STATUS.score.sindarov}`,
      `- ${t.scoreboard.gukeshName}${colon}${MATCH_STATUS.score.gukesh}`,
      `- ${t.scoreboard.targetNote}`,
      "",
      ...paras([t.scoreboard.funFact, t.scoreboard.scheduleNote]),
    ]),
    ...prose(t.howItWorks),
    ...section(t.players.heading, [
      ...paras([t.players.intro]),
      `**${t.players.cards.gukesh.name}** (${t.players.cards.gukesh.role})`,
      "",
      ...t.players.cards.gukesh.facts.map((f) => `- ${f}`),
      "",
      ...paras(t.players.cards.gukesh.story),
      `**${t.players.cards.sindarov.name}** (${t.players.cards.sindarov.role})`,
      "",
      ...t.players.cards.sindarov.facts.map((f) => `- ${f}`),
      "",
      ...paras(t.players.cards.sindarov.story),
    ]),
    ...section(t.game6.heading, [
      ...paras(t.game6.paragraphs),
      `- ${t.game6.sacrificeFigure.caption}`,
      "",
      ...paras([t.game6.replayIntro]),
      `${plain(t.game6.replayCaption)}${colon}${moves}`,
      "",
      `**${t.game6.notesHeading}**`,
      "",
      ...t.game6.notes.map((n) => `- ${plain(n)}`),
      "",
    ]),
    ...section(t.tryIt.heading, [
      `**${t.tryIt.prompt}**`,
      "",
      ...paras([t.tryIt.intro]),
      `${t.tryIt.answerLabel}${colon}${GAME6_PUZZLE.answer}`,
      "",
      ...paras([t.tryIt.after]),
    ]),
    ...quickText(HEAD[locale].quick, t.quick),
    ...section(t.sources.heading, [
      ...paras([t.sources.intro]),
      ...WCC2026_SOURCES.map((src) => `- ${src.text}: ${src.url}`),
      "",
    ]),
  ];
}

import { getIntlayer } from "intlayer";
import { type AppLocale } from "@/lib/i18n";
import {
  CENTER_PAWN_LINE,
  moveLabel,
  PAWN_TRAP_PUZZLE,
  ROOK_TRAP_PUZZLE,
  SCREEN_HORSES_LINE,
  xiangqiLabels,
} from "@/content/openings/xiangqi";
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

const PATH = "/openings/xiangqi";

/** Moves numbered in pairs: 1. 炮二平五 马8进7 2. … */

export function openingsXiangqiLinks(locale: AppLocale): string[] {
  const t = getIntlayer("openings-xiangqi-page", locale);
  return [link(t, PATH, locale)];
}

export function openingsXiangqiFull(
  locale: AppLocale,
  colon: string
): string[] {
  const t = getIntlayer("openings-xiangqi-page", locale);
  const sections = Object.fromEntries(
    t.sections.map((x) => [String(x.id), x] as const)
  );
  const sec = (id: string, more: string[] = []) =>
    section(sections[id]!.heading, [
      ...paras(sections[id]!.paragraphs),
      ...more,
    ]);
  const puzzle = (
    p: typeof ROOK_TRAP_PUZZLE,
    w: { prompt: unknown; hint: unknown; explain: unknown }
  ) => [
    `- ${w.prompt}. ${t.puzzles.hintLabel}${colon}${plain(w.hint)} ${t.puzzles.answerLabel}${colon}${moveLabel(p.fen, p.solution[0]!, locale)}. ${plain(w.explain)}`,
    "",
  ];
  const words = t.puzzles as unknown as Record<
    string,
    { prompt: unknown; hint: unknown; explain: unknown }
  >;
  const traps = t.trapItems;
  return [
    ...heading(t, PATH, locale),
    plain(t.notation),
    "",
    ...sec("three-jobs"),
    ...sec("sayings", [
      ...t.sayingsList.flatMap((x) => [
        `- **${x.saying}** ${plain(x.meaning)}`,
      ]),
      "",
      `**${t.rhyme.title}** ${t.rhyme.note} ${t.rhyme.lines.map(String).join(" ")}`,
      "",
    ]),
    ...sec("central-cannon"),
    ...sec("screen-horses", [
      numbered(xiangqiLabels(SCREEN_HORSES_LINE, locale)),
      "",
      ...t.screenHorses.moves.map((m) => `- ${plain(m)}`),
      "",
      ...paras([t.screenHorses.after]),
    ]),
    ...sec("elephant"),
    ...sec("pawn"),
    ...sec("traps", [
      `**${traps.chariot.heading}**`,
      "",
      ...paras(traps.chariot.paragraphs),
      ...puzzle(ROOK_TRAP_PUZZLE, words[ROOK_TRAP_PUZZLE.id]!),
      `**${traps.pawn.heading}**`,
      "",
      ...paras(traps.pawn.paragraphs),
      ...puzzle(PAWN_TRAP_PUZZLE, words[PAWN_TRAP_PUZZLE.id]!),
      `**${traps.center.heading}**`,
      "",
      ...paras(traps.center.paragraphs),
      numbered(xiangqiLabels(CENTER_PAWN_LINE, locale)),
      "",
    ]),
    ...sec("practice"),
    ...quickText(HEAD[locale].quick, t.quick),
    ...prose(t.sources),
    ...prose(t.next),
  ];
}

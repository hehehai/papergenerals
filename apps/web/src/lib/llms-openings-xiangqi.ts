/**
 * /llms.txt and /llms-full.txt lines of /openings/xiangqi (第五批, project
 * threads/64.md). Kept apart from llms.ts so the batch's three threads
 * don't edit the same lines; llms.ts calls these two functions.
 */
import { getIntlayer } from "intlayer";
import { plainText } from "@/content/markup";
import {
  CENTER_PAWN_LINE,
  moveLabel,
  PAWN_TRAP_PUZZLE,
  ROOK_TRAP_PUZZLE,
  SCREEN_HORSES_LINE,
  xiangqiLabels,
} from "@/content/openings/xiangqi";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const PATH = "/openings/xiangqi";
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);

/** Moves numbered in pairs: 1. 炮二平五 马8进7 2. … */
const numbered = (labels: string[]) =>
  labels.map((l, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${l}` : l)).join(" ");

/** The link line (guides). */
export function openingsXiangqiLinks(locale: AppLocale): string[] {
  const t = getIntlayer("openings-xiangqi-page", locale);
  return [
    `- [${s(t.title)}](${absoluteUrl(PATH, locale)}): ${s(t.meta.description)}`,
  ];
}

/** The page in full (same words as the page). */
export function openingsXiangqiFull(
  locale: AppLocale,
  colon: string
): string[] {
  const t = getIntlayer("openings-xiangqi-page", locale);
  const section = (title: unknown, body: string[]) => [
    `#### ${s(title)}`,
    "",
    ...body,
  ];
  const sections = Object.fromEntries(
    t.sections.map((x) => [s(x.id), x] as const)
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
    `- ${s(w.prompt)}. ${s(t.puzzles.hintLabel)}${colon}${plainText(s(w.hint))} ${s(t.puzzles.answerLabel)}${colon}${moveLabel(p.fen, p.solution[0]!, locale)}. ${plainText(s(w.explain))}`,
    "",
  ];
  const words = t.puzzles as unknown as Record<
    string,
    { prompt: unknown; hint: unknown; explain: unknown }
  >;
  const traps = t.trapItems;
  return [
    `### ${s(t.title)}`,
    "",
    absoluteUrl(PATH, locale),
    "",
    plainText(s(t.lead)),
    "",
    plainText(s(t.notation)),
    "",
    ...sec("three-jobs"),
    ...sec("sayings", [
      ...t.sayingsList.flatMap((x) => [
        `- **${s(x.saying)}** ${plainText(s(x.meaning))}`,
      ]),
      "",
      `**${s(t.rhyme.title)}** ${s(t.rhyme.note)} ${t.rhyme.lines.map(s).join(" ")}`,
      "",
    ]),
    ...sec("central-cannon"),
    ...sec("screen-horses", [
      numbered(xiangqiLabels(SCREEN_HORSES_LINE, locale)),
      "",
      ...t.screenHorses.moves.map((m) => `- ${plainText(s(m))}`),
      "",
      ...paras([t.screenHorses.after]),
    ]),
    ...sec("elephant"),
    ...sec("pawn"),
    ...sec("traps", [
      `**${s(traps.chariot.heading)}**`,
      "",
      ...paras(traps.chariot.paragraphs),
      ...puzzle(ROOK_TRAP_PUZZLE, words[ROOK_TRAP_PUZZLE.id]!),
      `**${s(traps.pawn.heading)}**`,
      "",
      ...paras(traps.pawn.paragraphs),
      ...puzzle(PAWN_TRAP_PUZZLE, words[PAWN_TRAP_PUZZLE.id]!),
      `**${s(traps.center.heading)}**`,
      "",
      ...paras(traps.center.paragraphs),
      numbered(xiangqiLabels(CENTER_PAWN_LINE, locale)),
      "",
    ]),
    ...sec("practice"),
    ...quickText(getIntlayer("llms", locale).quick, t.quick),
    ...section(t.sources.heading, paras(t.sources.paragraphs)),
    ...section(t.next.heading, paras(t.next.paragraphs)),
  ];
}

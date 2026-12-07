/**
 * /llms.txt and /llms-full.txt lines of /players/mikhail-tal (project
 * threads/93.md). Kept apart from llms.ts so parallel player-page threads
 * don't conflict; llms.ts calls these two functions.
 */
import { getIntlayer } from "intlayer";
import { plainText } from "@/content/markup";
import {
  SACRIFICE_ROW_IDS,
  TAL_MILESTONE_IDS,
  TAL_PITFALL_CARDS,
  TAL_PUZZLES,
  TAL_SMYSLOV_GAME,
  TAL_SOURCES,
} from "@/content/players/mikhail-tal";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const PATH = "/players/mikhail-tal";
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);

/** The link line for /llms.txt. */
export function mikhailTalLinks(locale: AppLocale): string[] {
  const t = getIntlayer("mikhail-tal-page", locale);
  return [
    `- [${s(t.title)}](${absoluteUrl(PATH, locale)}): ${s(t.meta.description)}`,
  ];
}

/** The page in full for /llms-full.txt (same words as the page). */
export function mikhailTalFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("mikhail-tal-page", locale);
  const section = (title: unknown, body: string[]) => [
    `#### ${s(title)}`,
    "",
    ...body,
  ];
  const milestones = t.story.rows as unknown as Record<
    string,
    { year: unknown; event: unknown; note: unknown }
  >;
  const sacRows = t.sacrifices.rows as unknown as Record<
    string,
    { aspect: unknown; tactical: unknown; real: unknown }
  >;
  const puzzles = t.tryIt.puzzles as unknown as Record<
    string,
    { title: unknown; prompt: unknown; intro: unknown; answer: unknown }
  >;
  const pitfalls = t.pitfalls.items as unknown as Record<
    string,
    { title: unknown; badge: unknown; text: unknown }
  >;
  const moves = TAL_SMYSLOV_GAME.san
    .map((san, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${san}` : san))
    .join(" ");

  return [
    `### ${s(t.title)}`,
    "",
    absoluteUrl(PATH, locale),
    "",
    plainText(s(t.lead)),
    "",
    ...section(t.story.heading, [
      ...paras(t.story.paragraphs),
      ...TAL_MILESTONE_IDS.map((id) => {
        const r = milestones[id]!;
        return `- ${s(r.year)} · ${s(r.event)}${colon}${plainText(s(r.note))}`;
      }),
      "",
      `**${s(t.story.quoteTitle)}**`,
      "",
      ...paras(t.story.quoteNote),
    ]),
    ...section(t.sacrifices.heading, [
      ...paras(t.sacrifices.paragraphs),
      ...SACRIFICE_ROW_IDS.map((id) => {
        const r = sacRows[id]!;
        return `- ${s(r.aspect)}${colon}${plainText(s(r.tactical))} / ${plainText(s(r.real))}`;
      }),
      "",
      ...paras([t.sacrifices.after]),
    ]),
    ...section(t.game.heading, [
      ...paras(t.game.paragraphs),
      `${s(t.game.replayCaption)}${colon}${moves}`,
      "",
      ...paras([t.game.after]),
    ]),
    ...section(t.tryIt.heading, [
      ...paras([t.tryIt.intro]),
      ...TAL_PUZZLES.flatMap((p) => {
        const w = puzzles[p.id]!;
        return [
          `**${s(w.title)}** — ${s(w.prompt)}`,
          "",
          plainText(s(w.intro)),
          "",
          `${s(t.tryIt.answerLabel)}${colon}${plainText(s(w.answer))}`,
          "",
        ];
      }),
    ]),
    ...section(t.pitfalls.heading, [
      ...paras([t.pitfalls.intro]),
      ...TAL_PITFALL_CARDS.map((card) => {
        const item = pitfalls[card.id]!;
        return `- ${s(item.title)} (${s(item.badge)})${colon}${plainText(s(item.text))}`;
      }),
      "",
    ]),
    ...quickText(getIntlayer("llms", locale).quick, t.quick),
    ...section(t.sources.heading, [
      ...paras([t.sources.intro]),
      ...TAL_SOURCES.map((src) => `- ${src.label}: ${src.url}`),
      "",
    ]),
  ];
}

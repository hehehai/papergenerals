/**
 * /llms.txt and /llms-full.txt lines of /players/judit-polgar (project
 * threads/91.md). Kept apart from llms.ts so parallel player-page threads
 * don't conflict; llms.ts calls these two functions.
 */
import { getIntlayer } from "intlayer";
import { plainText } from "@/content/markup";
import {
  CHAMPION_IDS,
  LESSON_CARDS,
  POLGAR_KASPAROV_GAME,
  POLGAR_PUZZLES,
  POLGAR_SOURCES,
} from "@/content/players/judit-polgar";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const PATH = "/players/judit-polgar";
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);

/** The link line for /llms.txt. */
export function juditPolgarLinks(locale: AppLocale): string[] {
  const t = getIntlayer("judit-polgar-page", locale);
  return [
    `- [${s(t.title)}](${absoluteUrl(PATH, locale)}): ${s(t.meta.description)}`,
  ];
}

/** The page in full for /llms-full.txt (same words as the page). */
export function juditPolgarFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("judit-polgar-page", locale);
  const section = (title: unknown, body: string[]) => [
    `#### ${s(title)}`,
    "",
    ...body,
  ];
  const rows = t.champions.rows as unknown as Record<
    string,
    { name: unknown; years: unknown; titles: unknown; highlight: unknown }
  >;
  const lessons = t.lessons.items as unknown as Record<
    string,
    { title: unknown; badge: unknown; text: unknown }
  >;
  const puzzles = t.tryIt.puzzles as unknown as Record<
    string,
    { title: unknown; prompt: unknown; intro: unknown; answer: unknown }
  >;
  const moves = POLGAR_KASPAROV_GAME.san
    .map((san, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${san}` : san))
    .join(" ");

  return [
    `### ${s(t.title)}`,
    "",
    absoluteUrl(PATH, locale),
    "",
    plainText(s(t.lead)),
    "",
    ...section(t.whyStrongest.heading, paras(t.whyStrongest.paragraphs)),
    ...section(t.family.heading, [
      ...paras(t.family.paragraphs),
      `**${s(t.family.championsNoteTitle)}**`,
      "",
      ...paras(t.family.championsNote),
    ]),
    ...section(t.game.heading, [
      ...paras(t.game.paragraphs),
      `${s(t.game.replayCaption)}${colon}${moves}`,
      "",
      ...paras([t.game.after]),
    ]),
    ...section(t.tryIt.heading, [
      ...paras([t.tryIt.intro]),
      ...POLGAR_PUZZLES.flatMap((p) => {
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
    ...section(t.champions.heading, [
      ...paras([t.champions.intro]),
      ...CHAMPION_IDS.map((id) => {
        const r = rows[id]!;
        return `- ${s(r.name)} (${s(r.years)}, ${s(r.titles)})${colon}${plainText(s(r.highlight))}`;
      }),
      "",
      `**${s(t.champions.noteTitle)}**`,
      "",
      ...paras(t.champions.note),
    ]),
    ...section(t.lessons.heading, [
      ...paras([t.lessons.intro]),
      ...LESSON_CARDS.map((card) => {
        const item = lessons[card.id]!;
        return `- ${s(item.title)} (${s(item.badge)})${colon}${plainText(s(item.text))}`;
      }),
      "",
    ]),
    ...quickText(getIntlayer("llms", locale).quick, t.quick),
    ...section(t.sources.heading, [
      ...paras([t.sources.intro]),
      ...POLGAR_SOURCES.map((src) => `- ${src.label}: ${src.url}`),
      "",
    ]),
  ];
}

/**
 * /llms.txt and /llms-full.txt lines of /players/chess-prodigies (project
 * threads/73.md). Kept apart from llms.ts so parallel player-page threads
 * don't conflict; llms.ts calls these two functions.
 */
import { getIntlayer } from "intlayer";
import { plainText } from "@/content/markup";
import {
  CARLSEN_ERNST_GAME,
  GM_RECORD_IDS,
  PRODIGY_CARDS,
  PRODIGY_PUZZLES,
  PRODIGY_SOURCES,
} from "@/content/players/chess-prodigies";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const PATH = "/players/chess-prodigies";
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);

/** The link line for /llms.txt. */
export function chessProdigiesLinks(locale: AppLocale): string[] {
  const t = getIntlayer("chess-prodigies-page", locale);
  return [
    `- [${s(t.title)}](${absoluteUrl(PATH, locale)}): ${s(t.meta.description)}`,
  ];
}

/** The page in full for /llms-full.txt (same words as the page). */
export function chessProdigiesFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("chess-prodigies-page", locale);
  const section = (title: unknown, body: string[]) => [
    `#### ${s(title)}`,
    "",
    ...body,
  ];
  const rows = t.records.rows as unknown as Record<
    string,
    { year: unknown; player: unknown; age: unknown; note: unknown }
  >;
  const stories = t.stories.items as unknown as Record<
    string,
    { name: unknown; badge: unknown; text: unknown }
  >;
  const puzzles = t.tryIt.puzzles as unknown as Record<
    string,
    { title: unknown; prompt: unknown; intro: unknown; answer: unknown }
  >;
  const moves = CARLSEN_ERNST_GAME.san
    .map((san, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${san}` : san))
    .join(" ");

  return [
    `### ${s(t.title)}`,
    "",
    absoluteUrl(PATH, locale),
    "",
    plainText(s(t.lead)),
    "",
    ...section(t.whatIsGm.heading, paras(t.whatIsGm.paragraphs)),
    ...section(t.records.heading, [
      ...paras([t.records.intro]),
      ...GM_RECORD_IDS.map((id) => {
        const r = rows[id]!;
        return `- ${s(r.year)} · ${s(r.player)} (${s(r.age)})${colon}${s(r.note)}`;
      }),
      "",
      `**${s(t.records.afterTitle)}**`,
      "",
      ...paras(t.records.afterNote),
    ]),
    ...section(t.champion.heading, paras(t.champion.paragraphs)),
    ...section(t.stories.heading, [
      ...paras([t.stories.intro]),
      ...PRODIGY_CARDS.map((card) => {
        const item = stories[card.id]!;
        return `- ${s(item.name)} (${s(item.badge)})${colon}${plainText(s(item.text))}`;
      }),
      "",
    ]),
    ...section(t.game.heading, [
      ...paras(t.game.paragraphs),
      `${s(t.game.replayCaption)}${colon}${moves}`,
      "",
      ...paras([t.game.after]),
    ]),
    ...section(t.tryIt.heading, [
      ...paras([t.tryIt.intro]),
      ...PRODIGY_PUZZLES.flatMap((p) => {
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
    ...section(t.parents.heading, paras(t.parents.paragraphs)),
    ...quickText(getIntlayer("llms", locale).quick, t.quick),
    ...section(t.sources.heading, [
      ...paras([t.sources.intro]),
      ...PRODIGY_SOURCES.map((src) => `- ${src.label}: ${src.url}`),
      "",
    ]),
  ];
}

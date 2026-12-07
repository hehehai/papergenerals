/**
 * /llms.txt and /llms-full.txt lines of /players/paul-morphy (project
 * threads/92.md). Kept apart from llms.ts so parallel player-page threads
 * don't conflict; llms.ts calls these two functions.
 */
import { getIntlayer } from "intlayer";
import { plainText } from "@/content/markup";
import {
  MORPHY_PUZZLES,
  MORPHY_SOURCES,
  MORPHY_TIMELINE_IDS,
  OPENING_PRINCIPLES,
  PAULSEN_MORPHY_GAME,
} from "@/content/players/paul-morphy";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const PATH = "/players/paul-morphy";
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);

/** The link line for /llms.txt. */
export function paulMorphyLinks(locale: AppLocale): string[] {
  const t = getIntlayer("paul-morphy-page", locale);
  return [
    `- [${s(t.title)}](${absoluteUrl(PATH, locale)}): ${s(t.meta.description)}`,
  ];
}

/** The page in full for /llms-full.txt (same words as the page). */
export function paulMorphyFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("paul-morphy-page", locale);
  const section = (title: unknown, body: string[]) => [
    `#### ${s(title)}`,
    "",
    ...body,
  ];
  const rows = t.story.rows as unknown as Record<
    string,
    { year: unknown; event: unknown; detail: unknown }
  >;
  const principles = t.principles.items as unknown as Record<
    string,
    { title: unknown; badge: unknown; text: unknown }
  >;
  const puzzles = t.tryIt.puzzles as unknown as Record<
    string,
    { title: unknown; prompt: unknown; intro: unknown; answer: unknown }
  >;
  const moves = PAULSEN_MORPHY_GAME.san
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
      ...MORPHY_TIMELINE_IDS.map((id) => {
        const r = rows[id]!;
        return `- ${s(r.year)} · ${s(r.event)}${colon}${plainText(s(r.detail))}`;
      }),
      "",
      `**${s(t.story.laterTitle)}**`,
      "",
      ...paras(t.story.laterNote),
    ]),
    ...section(t.principles.heading, [
      ...paras(t.principles.intro),
      ...OPENING_PRINCIPLES.map((rule) => {
        const item = principles[rule.id]!;
        return `- **${s(item.title)}** (${s(item.badge)})${colon}${plainText(s(item.text))}`;
      }),
      "",
      `**${s(t.principles.operaBoxTitle)}**`,
      "",
      plainText(s(t.principles.operaBoxText)),
      "",
    ]),
    ...section(t.game.heading, [
      ...paras(t.game.paragraphs),
      `${s(t.game.replayCaption)}${colon}${moves}`,
      "",
      ...paras(t.game.after),
    ]),
    ...section(t.tryIt.heading, [
      ...paras([t.tryIt.intro]),
      ...MORPHY_PUZZLES.flatMap((p) => {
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
    ...quickText(getIntlayer("llms", locale).quick, t.quick),
    ...section(t.sources.heading, [
      ...paras([t.sources.intro]),
      ...MORPHY_SOURCES.map((src) => `- ${src.label}: ${src.url}`),
      "",
    ]),
  ];
}

import { getIntlayer } from "intlayer";
import { type AppLocale } from "@/lib/i18n";
import {
  CHAMPION_IDS,
  LESSON_CARDS,
  POLGAR_KASPAROV_GAME,
  POLGAR_PUZZLES,
  POLGAR_SOURCES,
} from "@/content/players/judit-polgar";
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

const PATH = "/players/judit-polgar";

export function juditPolgarLinks(locale: AppLocale): string[] {
  const t = getIntlayer("judit-polgar-page", locale);
  return [link(t, PATH, locale)];
}

export function juditPolgarFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("judit-polgar-page", locale);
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
  const moves = numbered(POLGAR_KASPAROV_GAME.san);

  return [
    ...heading(t, PATH, locale),
    ...prose(t.whyStrongest),
    ...section(t.family.heading, [
      ...paras(t.family.paragraphs),
      `**${t.family.championsNoteTitle}**`,
      "",
      ...paras(t.family.championsNote),
    ]),
    ...section(t.game.heading, [
      ...paras(t.game.paragraphs),
      `${t.game.replayCaption}${colon}${moves}`,
      "",
      ...paras([t.game.after]),
    ]),
    ...section(t.tryIt.heading, [
      ...paras([t.tryIt.intro]),
      ...POLGAR_PUZZLES.flatMap((p) => {
        const w = puzzles[p.id]!;
        return [
          `**${w.title}** — ${w.prompt}`,
          "",
          plain(w.intro),
          "",
          `${t.tryIt.answerLabel}${colon}${plain(w.answer)}`,
          "",
        ];
      }),
    ]),
    ...section(t.champions.heading, [
      ...paras([t.champions.intro]),
      ...CHAMPION_IDS.map((id) => {
        const r = rows[id]!;
        return `- ${r.name} (${r.years}, ${r.titles})${colon}${plain(r.highlight)}`;
      }),
      "",
      `**${t.champions.noteTitle}**`,
      "",
      ...paras(t.champions.note),
    ]),
    ...section(t.lessons.heading, [
      ...paras([t.lessons.intro]),
      ...LESSON_CARDS.map((card) => {
        const item = lessons[card.id]!;
        return `- ${item.title} (${item.badge})${colon}${plain(item.text)}`;
      }),
      "",
    ]),
    ...quickText(HEAD[locale].quick, t.quick),
    ...section(t.sources.heading, [
      ...paras([t.sources.intro]),
      ...POLGAR_SOURCES.map((src) => `- ${src.label}: ${src.url}`),
      "",
    ]),
  ];
}

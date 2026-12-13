import { getIntlayer } from "intlayer";
import { type AppLocale } from "@/lib/i18n";
import {
  SACRIFICE_ROW_IDS,
  TAL_MILESTONE_IDS,
  TAL_PITFALL_CARDS,
  TAL_PUZZLES,
  TAL_SMYSLOV_GAME,
  TAL_SOURCES,
} from "@/content/players/mikhail-tal";
import { quickText } from "./llms-quick";
import { HEAD } from "./llms-words";
import { plain, paras, section, heading, link, numbered } from "./llms-format";

const PATH = "/players/mikhail-tal";

export function mikhailTalLinks(locale: AppLocale): string[] {
  const t = getIntlayer("mikhail-tal-page", locale);
  return [link(t, PATH, locale)];
}

export function mikhailTalFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("mikhail-tal-page", locale);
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
  const moves = numbered(TAL_SMYSLOV_GAME.san);

  return [
    ...heading(t, PATH, locale),
    ...section(t.story.heading, [
      ...paras(t.story.paragraphs),
      ...TAL_MILESTONE_IDS.map((id) => {
        const r = milestones[id]!;
        return `- ${r.year} · ${r.event}${colon}${plain(r.note)}`;
      }),
      "",
      `**${t.story.quoteTitle}**`,
      "",
      ...paras(t.story.quoteNote),
    ]),
    ...section(t.sacrifices.heading, [
      ...paras(t.sacrifices.paragraphs),
      ...SACRIFICE_ROW_IDS.map((id) => {
        const r = sacRows[id]!;
        return `- ${r.aspect}${colon}${plain(r.tactical)} / ${plain(r.real)}`;
      }),
      "",
      ...paras([t.sacrifices.after]),
    ]),
    ...section(t.game.heading, [
      ...paras(t.game.paragraphs),
      `${t.game.replayCaption}${colon}${moves}`,
      "",
      ...paras([t.game.after]),
    ]),
    ...section(t.tryIt.heading, [
      ...paras([t.tryIt.intro]),
      ...TAL_PUZZLES.flatMap((p) => {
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
    ...section(t.pitfalls.heading, [
      ...paras([t.pitfalls.intro]),
      ...TAL_PITFALL_CARDS.map((card) => {
        const item = pitfalls[card.id]!;
        return `- ${item.title} (${item.badge})${colon}${plain(item.text)}`;
      }),
      "",
    ]),
    ...quickText(HEAD[locale].quick, t.quick),
    ...section(t.sources.heading, [
      ...paras([t.sources.intro]),
      ...TAL_SOURCES.map((src) => `- ${src.label}: ${src.url}`),
      "",
    ]),
  ];
}

import { getIntlayer } from "intlayer";
import {
  CARLSEN_ERNST_GAME,
  GM_RECORD_IDS,
  PRODIGY_CARDS,
  PRODIGY_PUZZLES,
  PRODIGY_SOURCES,
} from "@/content/players/chess-prodigies";
import { type AppLocale } from "@/lib/i18n";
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

const PATH = "/players/chess-prodigies";

export function chessProdigiesLinks(locale: AppLocale): string[] {
  const t = getIntlayer("chess-prodigies-page", locale);
  return [link(t, PATH, locale)];
}

export function chessProdigiesFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("chess-prodigies-page", locale);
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
  const moves = numbered(CARLSEN_ERNST_GAME.san);

  return [
    ...heading(t, PATH, locale),
    ...prose(t.whatIsGm),
    ...section(t.records.heading, [
      ...paras([t.records.intro]),
      ...GM_RECORD_IDS.map((id) => {
        const r = rows[id]!;
        return `- ${r.year} · ${r.player} (${r.age})${colon}${r.note}`;
      }),
      "",
      `**${t.records.afterTitle}**`,
      "",
      ...paras(t.records.afterNote),
    ]),
    ...prose(t.champion),
    ...section(t.stories.heading, [
      ...paras([t.stories.intro]),
      ...PRODIGY_CARDS.map((card) => {
        const item = stories[card.id]!;
        return `- ${item.name} (${item.badge})${colon}${plain(item.text)}`;
      }),
      "",
    ]),
    ...section(t.game.heading, [
      ...paras(t.game.paragraphs),
      `${t.game.replayCaption}${colon}${moves}`,
      "",
      ...paras([t.game.after]),
    ]),
    ...section(t.tryIt.heading, [
      ...paras([t.tryIt.intro]),
      ...PRODIGY_PUZZLES.flatMap((p) => {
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
    ...prose(t.parents),
    ...quickText(HEAD[locale].quick, t.quick),
    ...section(t.sources.heading, [
      ...paras([t.sources.intro]),
      ...PRODIGY_SOURCES.map((src) => `- ${src.label}: ${src.url}`),
      "",
    ]),
  ];
}

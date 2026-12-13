import {
  CARLSEN_ERNST_GAME,
  GM_RECORD_IDS,
  PRODIGY_CARDS,
  PRODIGY_PUZZLES,
  PRODIGY_SOURCES,
} from "@/content/players/chess-prodigies";
import {
  CHAMPION_IDS,
  LESSON_CARDS,
  POLGAR_KASPAROV_GAME,
  POLGAR_PUZZLES,
  POLGAR_SOURCES,
} from "@/content/players/judit-polgar";
import {
  MORPHY_PUZZLES,
  MORPHY_SOURCES,
  MORPHY_TIMELINE_IDS,
  OPENING_PRINCIPLES,
  PAULSEN_MORPHY_GAME,
} from "@/content/players/paul-morphy";
import {
  SACRIFICE_ROW_IDS,
  TAL_MILESTONE_IDS,
  TAL_PITFALL_CARDS,
  TAL_PUZZLES,
  TAL_SMYSLOV_GAME,
  TAL_SOURCES,
} from "@/content/players/mikhail-tal";
import { getIntlayer } from "intlayer";
import type { AppLocale } from "@/lib/i18n";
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

function gameAndPuzzles(
  {
    game,
    tryIt,
  }: {
    game: {
      heading: unknown;
      paragraphs: readonly unknown[];
      replayCaption: unknown;
      after: unknown;
    };
    tryIt: {
      heading: unknown;
      intro: unknown;
      answerLabel: unknown;
      puzzles: Record<
        string,
        { title: unknown; prompt: unknown; intro: unknown; answer: unknown }
      >;
    };
  },
  colon: string,
  san: readonly string[],
  puzzles: readonly { id: string }[]
) {
  return [
    ...section(game.heading, [
      ...paras(game.paragraphs),
      `${game.replayCaption}${colon}${numbered(san)}`,
      "",
      ...paras(Array.isArray(game.after) ? game.after : [game.after]),
    ]),
    ...section(tryIt.heading, [
      ...paras([tryIt.intro]),
      ...puzzles.flatMap(({ id }) => {
        const w = tryIt.puzzles[id]!;
        return [
          `**${w.title}** — ${w.prompt}`,
          "",
          plain(w.intro),
          "",
          `${tryIt.answerLabel}${colon}${plain(w.answer)}`,
          "",
        ];
      }),
    ]),
  ];
}

function sources(
  words: { heading: unknown; intro: unknown },
  items: readonly { label: string; url: string }[]
) {
  return section(words.heading, [
    ...paras([words.intro]),
    ...items.map((src) => `- ${src.label}: ${src.url}`),
    "",
  ]);
}

const CHESS_PRODIGIES_PATH = "/players/chess-prodigies";

export function chessProdigiesLinks(locale: AppLocale): string[] {
  const t = getIntlayer("chess-prodigies-page", locale);
  return [link(t, CHESS_PRODIGIES_PATH, locale)];
}

export function chessProdigiesFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("chess-prodigies-page", locale);
  const rows = t.records.rows;
  const stories = t.stories.items;

  return [
    ...heading(t, CHESS_PRODIGIES_PATH, locale),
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
    ...gameAndPuzzles(t, colon, CARLSEN_ERNST_GAME.san, PRODIGY_PUZZLES),
    ...prose(t.parents),
    ...quickText(HEAD[locale].quick, t.quick),
    ...sources(t.sources, PRODIGY_SOURCES),
  ];
}

const JUDIT_POLGAR_PATH = "/players/judit-polgar";

export function juditPolgarLinks(locale: AppLocale): string[] {
  const t = getIntlayer("judit-polgar-page", locale);
  return [link(t, JUDIT_POLGAR_PATH, locale)];
}

export function juditPolgarFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("judit-polgar-page", locale);
  const rows = t.champions.rows;
  const lessons = t.lessons.items;

  return [
    ...heading(t, JUDIT_POLGAR_PATH, locale),
    ...prose(t.whyStrongest),
    ...section(t.family.heading, [
      ...paras(t.family.paragraphs),
      `**${t.family.championsNoteTitle}**`,
      "",
      ...paras(t.family.championsNote),
    ]),
    ...gameAndPuzzles(t, colon, POLGAR_KASPAROV_GAME.san, POLGAR_PUZZLES),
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
    ...sources(t.sources, POLGAR_SOURCES),
  ];
}

const PAUL_MORPHY_PATH = "/players/paul-morphy";

export function paulMorphyLinks(locale: AppLocale): string[] {
  const t = getIntlayer("paul-morphy-page", locale);
  return [link(t, PAUL_MORPHY_PATH, locale)];
}

export function paulMorphyFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("paul-morphy-page", locale);
  const rows = t.story.rows;
  const principles = t.principles.items;

  return [
    ...heading(t, PAUL_MORPHY_PATH, locale),
    ...section(t.story.heading, [
      ...paras(t.story.paragraphs),
      ...MORPHY_TIMELINE_IDS.map((id) => {
        const r = rows[id]!;
        return `- ${r.year} · ${r.event}${colon}${plain(r.detail)}`;
      }),
      "",
      `**${t.story.laterTitle}**`,
      "",
      ...paras(t.story.laterNote),
    ]),
    ...section(t.principles.heading, [
      ...paras(t.principles.intro),
      ...OPENING_PRINCIPLES.map((rule) => {
        const item = principles[rule.id]!;
        return `- **${item.title}** (${item.badge})${colon}${plain(item.text)}`;
      }),
      "",
      `**${t.principles.operaBoxTitle}**`,
      "",
      plain(t.principles.operaBoxText),
      "",
    ]),
    ...gameAndPuzzles(t, colon, PAULSEN_MORPHY_GAME.san, MORPHY_PUZZLES),
    ...quickText(HEAD[locale].quick, t.quick),
    ...sources(t.sources, MORPHY_SOURCES),
  ];
}

const MIKHAIL_TAL_PATH = "/players/mikhail-tal";

export function mikhailTalLinks(locale: AppLocale): string[] {
  const t = getIntlayer("mikhail-tal-page", locale);
  return [link(t, MIKHAIL_TAL_PATH, locale)];
}

export function mikhailTalFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("mikhail-tal-page", locale);
  const milestones = t.story.rows;
  const sacRows = t.sacrifices.rows;
  const pitfalls = t.pitfalls.items;

  return [
    ...heading(t, MIKHAIL_TAL_PATH, locale),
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
    ...gameAndPuzzles(t, colon, TAL_SMYSLOV_GAME.san, TAL_PUZZLES),
    ...section(t.pitfalls.heading, [
      ...paras([t.pitfalls.intro]),
      ...TAL_PITFALL_CARDS.map((card) => {
        const item = pitfalls[card.id]!;
        return `- ${item.title} (${item.badge})${colon}${plain(item.text)}`;
      }),
      "",
    ]),
    ...quickText(HEAD[locale].quick, t.quick),
    ...sources(t.sources, TAL_SOURCES),
  ];
}

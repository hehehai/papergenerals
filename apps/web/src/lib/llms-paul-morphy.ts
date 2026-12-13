import { getIntlayer } from "intlayer";
import { type AppLocale } from "@/lib/i18n";
import {
  MORPHY_PUZZLES,
  MORPHY_SOURCES,
  MORPHY_TIMELINE_IDS,
  OPENING_PRINCIPLES,
  PAULSEN_MORPHY_GAME,
} from "@/content/players/paul-morphy";
import { quickText } from "./llms-quick";
import { HEAD } from "./llms-words";
import { plain, paras, section, heading, link, numbered } from "./llms-format";

const PATH = "/players/paul-morphy";

export function paulMorphyLinks(locale: AppLocale): string[] {
  const t = getIntlayer("paul-morphy-page", locale);
  return [link(t, PATH, locale)];
}

export function paulMorphyFull(locale: AppLocale, colon: string): string[] {
  const t = getIntlayer("paul-morphy-page", locale);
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
  const moves = numbered(PAULSEN_MORPHY_GAME.san);

  return [
    ...heading(t, PATH, locale),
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
    ...section(t.game.heading, [
      ...paras(t.game.paragraphs),
      `${t.game.replayCaption}${colon}${moves}`,
      "",
      ...paras(t.game.after),
    ]),
    ...section(t.tryIt.heading, [
      ...paras([t.tryIt.intro]),
      ...MORPHY_PUZZLES.flatMap((p) => {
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
    ...quickText(HEAD[locale].quick, t.quick),
    ...section(t.sources.heading, [
      ...paras([t.sources.intro]),
      ...MORPHY_SOURCES.map((src) => `- ${src.label}: ${src.url}`),
      "",
    ]),
  ];
}

import { getIntlayer } from "intlayer";
import { type AppLocale } from "@/lib/i18n";
import {
  STRATEGY_BLOCKS,
  STRATEGY_DEFEND,
  STRATEGY_PATH,
  STRATEGY_TRIES,
} from "@/content/strategy";
import { quickText } from "./llms-quick";
import { HEAD } from "./llms-words";
import { plain, paras, heading, link, idOf } from "./llms-format";

interface Words {
  title: unknown;
  lead: unknown;
  meta: { description: unknown };
  sections: readonly {
    id: unknown;
    heading: unknown;
    paragraphs: readonly unknown[];
    after?: readonly unknown[];
  }[];
  tips: readonly { title: unknown; text: unknown }[];
  checklist: { title: unknown; items: readonly unknown[] };
  figures: Record<string, { caption: unknown }>;
  tries: Record<string, { heading: unknown; intro: unknown; praise?: unknown }>;
  labels: { answer: unknown };
  defendAnswer: unknown;
  quick: readonly { q: unknown; a: unknown }[];
}

const words = (locale: AppLocale) =>
  getIntlayer("chess-strategy-page", locale) as unknown as Words;

export function strategyLinks(locale: AppLocale): string[] {
  const w = words(locale);
  return [link(w, STRATEGY_PATH, locale)];
}

export function strategyFull(locale: AppLocale, colon: string): string[] {
  const w = words(locale);
  const quick = HEAD[locale].quick;
  const answer = plain(w.labels.answer);
  const blockText = (id: string) =>
    (STRATEGY_BLOCKS[id] ?? []).flatMap((b): string[] => {
      switch (b.kind) {
        case "tips":
          return [
            ...w.tips.map((t, i) => `${i + 1}. ${t.title}${plain(t.text)}`),
            "",
          ];
        case "checklist":
          return [
            `**${w.checklist.title}**`,
            "",
            ...w.checklist.items.map((t, i) => `${i + 1}. ${plain(t)}`),
            "",
          ];
        case "figures":
          return [...b.ids.map((f) => `- ${plain(w.figures[f]!.caption)}`), ""];
        case "try": {
          const t = w.tries[b.id]!;
          const data = STRATEGY_TRIES.find((x) => x.id === b.id)!;
          return [
            `**${t.heading}** ${plain(t.intro)}`,
            "",
            `${answer}${colon}${data.answer}${t.praise ? ` — ${plain(t.praise)}` : ""}`,
            "",
          ];
        }
        case "defend": {
          const t = w.tries[STRATEGY_DEFEND.id]!;
          return [
            `**${t.heading}** ${plain(t.intro)}`,
            "",
            `${answer}${colon}${plain(w.defendAnswer)}`,
            "",
          ];
        }
      }
    });
  const next = w.sections.find((x) => idOf(x.id) === "next");
  return [
    ...heading(w, STRATEGY_PATH, locale),
    ...w.sections
      .filter((x) => idOf(x.id) !== "next")
      .flatMap((x) => [
        `#### ${x.heading}`,
        "",
        ...paras(x.paragraphs),
        ...blockText(idOf(x.id)),
        ...paras(x.after ?? []),
      ]),
    ...quickText(quick, w.quick),
    ...(next ? [`#### ${next.heading}`, "", ...paras(next.paragraphs)] : []),
  ];
}

/**
 * /llms.txt and /llms-full.txt lines of /chess-strategy-for-beginners
 * (第五批, project threads/62.md). Kept apart from llms.ts so the batch's
 * threads don't edit the same lines; llms.ts calls these two functions.
 */
import { getIntlayer } from "intlayer";
import { plainText } from "@/content/markup";
import {
  STRATEGY_BLOCKS,
  STRATEGY_DEFEND,
  STRATEGY_PATH,
  STRATEGY_TRIES,
} from "@/content/strategy";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);
const idOf = (id: unknown) =>
  typeof id === "string" ? id : String((id as { value?: string })?.value ?? id);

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

/** The link line, for the guides list. */
export function strategyLinks(locale: AppLocale): string[] {
  const w = words(locale);
  return [
    `- [${s(w.title)}](${absoluteUrl(STRATEGY_PATH, locale)}): ${s(w.meta.description)}`,
  ];
}

/** The page in full (same words as the page, answers included). */
export function strategyFull(locale: AppLocale, colon: string): string[] {
  const w = words(locale);
  const quick = getIntlayer("llms", locale).quick;
  const answer = plainText(s(w.labels.answer));
  const blockText = (id: string) =>
    (STRATEGY_BLOCKS[id] ?? []).flatMap((b): string[] => {
      switch (b.kind) {
        case "tips":
          return [
            ...w.tips.map(
              (t, i) => `${i + 1}. ${s(t.title)}${plainText(s(t.text))}`
            ),
            "",
          ];
        case "checklist":
          return [
            `**${s(w.checklist.title)}**`,
            "",
            ...w.checklist.items.map((t, i) => `${i + 1}. ${plainText(s(t))}`),
            "",
          ];
        case "figures":
          return [
            ...b.ids.map((f) => `- ${plainText(s(w.figures[f]!.caption))}`),
            "",
          ];
        case "try": {
          const t = w.tries[b.id]!;
          const data = STRATEGY_TRIES.find((x) => x.id === b.id)!;
          return [
            `**${s(t.heading)}** ${plainText(s(t.intro))}`,
            "",
            `${answer}${colon}${data.answer}${t.praise ? ` — ${plainText(s(t.praise))}` : ""}`,
            "",
          ];
        }
        case "defend": {
          const t = w.tries[STRATEGY_DEFEND.id]!;
          return [
            `**${s(t.heading)}** ${plainText(s(t.intro))}`,
            "",
            `${answer}${colon}${plainText(s(w.defendAnswer))}`,
            "",
          ];
        }
      }
    });
  const next = w.sections.find((x) => idOf(x.id) === "next");
  return [
    `### ${s(w.title)}`,
    "",
    absoluteUrl(STRATEGY_PATH, locale),
    "",
    plainText(s(w.lead)),
    "",
    ...w.sections
      .filter((x) => idOf(x.id) !== "next")
      .flatMap((x) => [
        `#### ${s(x.heading)}`,
        "",
        ...paras(x.paragraphs),
        ...blockText(idOf(x.id)),
        ...paras(x.after ?? []),
      ]),
    ...quickText(quick, w.quick),
    ...(next ? [`#### ${s(next.heading)}`, "", ...paras(next.paragraphs)] : []),
  ];
}

/**
 * /llms.txt and /llms-full.txt lines of the 规则小题 pages (第四批 A,
 * project threads/49.md): castling, en passant, promotion, stalemate.
 * Kept apart from llms.ts (the batch's threads edit their own files);
 * llms.ts calls these two functions.
 */
import { getIntlayer } from "intlayer";
import { plainText } from "@/content/markup";
import { RULE_TOPICS } from "@/content/rules/topic-pages";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const url = (path: string, locale: AppLocale) => absoluteUrl(path, locale);
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);

interface Words {
  title: unknown;
  lead: unknown;
  meta: { description: unknown };
  sections: readonly {
    heading: unknown;
    id: string;
    paragraphs: readonly unknown[];
    after?: readonly unknown[];
  }[];
  figures: Record<string, { caption: unknown }>;
  tries: Record<string, { heading: unknown; intro: unknown; praise: unknown }>;
  quiz?: Record<string, { answer: unknown }>;
  quick: readonly { q: unknown; a: unknown }[];
}

function words(locale: AppLocale): Words[] {
  return [
    getIntlayer("castling-page", locale),
    getIntlayer("en-passant-page", locale),
    getIntlayer("promotion-page", locale),
    getIntlayer("stalemate-page", locale),
  ] as unknown as Words[];
}

/** The link lines (one per page), for the guides list. */
export function fourthBatchALinks(locale: AppLocale): string[] {
  const all = words(locale);
  return RULE_TOPICS.map(
    (page, i) =>
      `- [${s(all[i]!.title)}](${url(page.path, locale)}): ${s(all[i]!.meta.description)}`
  );
}

/** The four pages in full (same words as the pages, answers included). */
export function fourthBatchAFull(locale: AppLocale, colon: string): string[] {
  const all = words(locale);
  const quick = getIntlayer("llms", locale).quick;
  return RULE_TOPICS.flatMap((page, i) => {
    const w = all[i]!;
    const blockText = (id: string) =>
      (page.blocks[id] ?? []).flatMap((b) => {
        if (b.kind === "try") {
          const t = w.tries[b.id]!;
          const answer = page.tries.find((x) => x.id === b.id)!.san;
          return [
            `**${s(t.heading)}** ${plainText(s(t.intro))}`,
            "",
            `${plainText(s(getIntlayer("rule-topic-ui", locale).answer))}${colon}${answer} — ${plainText(s(t.praise))}`,
            "",
          ];
        }
        if (b.kind === "quiz")
          return b.ids
            .flatMap((q) => [
              `- ${plainText(s(w.figures[q]!.caption))} ${plainText(s(w.quiz![q]!.answer))}`,
            ])
            .concat([""]);
        return [];
      });
    const idOf = (id: unknown) =>
      typeof id === "string"
        ? id
        : String((id as { value?: string })?.value ?? id);
    const next = w.sections.find((x) => idOf(x.id) === "next");
    return [
      `### ${s(w.title)}`,
      "",
      url(page.path, locale),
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
      ...(next
        ? [`#### ${s(next.heading)}`, "", ...paras(next.paragraphs)]
        : []),
    ];
  });
}

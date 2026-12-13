import { getIntlayer } from "intlayer";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { RULE_TOPICS } from "@/content/rules/topic-pages";
import { quickText } from "./llms-quick";
import { HEAD } from "./llms-words";
import { plain, paras, heading, idOf } from "./llms-format";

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

export function ruleTopicsLinks(locale: AppLocale): string[] {
  const all = words(locale);
  return RULE_TOPICS.map(
    (page, i) =>
      `- [${all[i]!.title}](${absoluteUrl(page.path, locale)}): ${all[i]!.meta.description}`
  );
}

/** The four pages in full (same words as the pages, answers included). */
export function ruleTopicsFull(locale: AppLocale, colon: string): string[] {
  const all = words(locale);
  const quick = HEAD[locale].quick;
  const answerLabel = getIntlayer("rule-topic-ui", locale).answer;
  return RULE_TOPICS.flatMap((page, i) => {
    const w = all[i]!;
    const blockText = (id: string) =>
      (page.blocks[id] ?? []).flatMap((b) => {
        if (b.kind === "try") {
          const t = w.tries[b.id]!;
          const answer = page.tries.find((x) => x.id === b.id)!.san;
          return [
            `**${t.heading}** ${plain(t.intro)}`,
            "",
            `${plain(answerLabel)}${colon}${answer} — ${plain(t.praise)}`,
            "",
          ];
        }
        if (b.kind === "quiz")
          return b.ids
            .flatMap((q) => [
              `- ${plain(w.figures[q]!.caption)} ${plain(w.quiz![q]!.answer)}`,
            ])
            .concat([""]);
        return [];
      });
    const next = w.sections.find((x) => idOf(x.id) === "next");
    return [
      ...heading(w, page.path, locale),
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
  });
}

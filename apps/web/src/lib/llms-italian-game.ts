/**
 * /llms.txt and /llms-full.txt lines of /openings/chess/italian-game
 * (第五批, project threads/63.md). Kept apart from llms.ts so the batch's
 * threads don't edit the same lines; llms.ts calls these two functions.
 */
import { getIntlayer } from "intlayer";
import { plainText } from "@/content/markup";
import {
  ITALIAN_BLOCKS,
  ITALIAN_PUZZLE,
} from "@/content/openings/italian-game";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const PATH = "/openings/chess/italian-game";

interface Words {
  title: unknown;
  lead: unknown;
  meta: { description: unknown };
  facts: { title: unknown; items: readonly unknown[] };
  sections: readonly {
    id: unknown;
    heading: unknown;
    paragraphs: readonly unknown[];
  }[];
  replays: Record<string, { title: unknown; caption: unknown }>;
  defends: Record<string, { title: unknown; prompt: unknown; answer: unknown }>;
  puzzle: { title: unknown; intro: unknown };
  labels: { answer: unknown };
  figures: Record<string, { caption: unknown }>;
  quick: readonly { q: unknown; a: unknown }[];
}

const words = (locale: AppLocale) =>
  getIntlayer("italian-game-page", locale) as unknown as Words;

const idOf = (id: unknown) =>
  typeof id === "string" ? id : String((id as { value?: string })?.value ?? id);

/** The link line (with the guides). */
export function italianGameLinks(locale: AppLocale): string[] {
  const t = words(locale);
  return [
    `- [${s(t.title)}](${absoluteUrl(PATH, locale)}): ${s(t.meta.description)}`,
  ];
}

/** The page in full (same words as the page, answers included). */
export function italianGameFull(locale: AppLocale, colon: string): string[] {
  const t = words(locale);
  const quick = getIntlayer("llms", locale).quick;
  const block = (b: (typeof ITALIAN_BLOCKS)[string][number]["block"]) => {
    switch (b.kind) {
      case "facts":
        return [
          `**${s(t.facts.title)}**`,
          "",
          ...t.facts.items.map((i) => `- ${plainText(s(i))}`),
          "",
        ];
      case "figures":
        return b.ids.flatMap((id) => [
          `(${plainText(s(t.figures[id]!.caption))})`,
          "",
        ]);
      case "replay": {
        const r = t.replays[b.id]!;
        return [`**${s(r.title)}** ${plainText(s(r.caption))}`, ""];
      }
      case "defend": {
        const d = t.defends[b.id]!;
        return [
          `**${s(d.title)}** ${plainText(s(d.prompt))}`,
          "",
          `${s(t.labels.answer)}${colon}${plainText(s(d.answer))}`,
          "",
        ];
      }
      case "puzzle":
        return [
          `**${s(t.puzzle.title)}** ${plainText(s(t.puzzle.intro))}`,
          "",
          `${s(t.labels.answer)}${colon}${ITALIAN_PUZZLE.answer} (lichess.org/training/${ITALIAN_PUZZLE.ref})`,
          "",
        ];
    }
  };
  const section = (x: Words["sections"][number]) => {
    const out: string[] = [`#### ${s(x.heading)}`, ""];
    let from = 0;
    for (const { at, block: b } of ITALIAN_BLOCKS[idOf(x.id)] ?? []) {
      for (const p of x.paragraphs.slice(from, at))
        out.push(plainText(s(p)), "");
      from = Math.max(from, at);
      out.push(...block(b));
    }
    for (const p of x.paragraphs.slice(from)) out.push(plainText(s(p)), "");
    return out;
  };
  const next = t.sections.find((x) => idOf(x.id) === "next");
  return [
    `### ${s(t.title)}`,
    "",
    absoluteUrl(PATH, locale),
    "",
    plainText(s(t.lead)),
    "",
    ...t.sections.filter((x) => idOf(x.id) !== "next").flatMap(section),
    ...quickText(quick, t.quick),
    ...(next ? section(next) : []),
  ];
}

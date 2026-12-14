import { getIntlayer } from "intlayer";
import { type AppLocale } from "@/lib/i18n";
import {
  ITALIAN_BLOCKS,
  ITALIAN_PUZZLE,
} from "@/content/openings/italian-game";
import { quickText } from "./llms-quick";
import { HEAD } from "./llms-words";
import { plain, heading, link, idOf } from "./llms-format";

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

export function italianGameLinks(locale: AppLocale): string[] {
  const t = words(locale);
  return [link(t, PATH, locale)];
}

export function italianGameFull(locale: AppLocale, colon: string): string[] {
  const t = words(locale);
  const quick = HEAD[locale].quick;
  const block = (b: (typeof ITALIAN_BLOCKS)[string][number]["block"]) => {
    switch (b.kind) {
      case "facts":
        return [
          `**${t.facts.title}**`,
          "",
          ...t.facts.items.map((i) => `- ${plain(i)}`),
          "",
        ];
      case "figures":
        return b.ids.flatMap((id) => [
          `(${plain(t.figures[id]!.caption)})`,
          "",
        ]);
      case "replay": {
        const r = t.replays[b.id]!;
        return [`**${r.title}** ${plain(r.caption)}`, ""];
      }
      case "defend": {
        const d = t.defends[b.id]!;
        return [
          `**${d.title}** ${plain(d.prompt)}`,
          "",
          `${t.labels.answer}${colon}${plain(d.answer)}`,
          "",
        ];
      }
      case "puzzle":
        return [
          `**${t.puzzle.title}** ${plain(t.puzzle.intro)}`,
          "",
          `${t.labels.answer}${colon}${ITALIAN_PUZZLE.answer} (lichess.org/training/${ITALIAN_PUZZLE.ref})`,
          "",
        ];
    }
  };
  const section = (x: Words["sections"][number]) => {
    const out: string[] = [`#### ${x.heading}`, ""];
    let from = 0;
    for (const { at, block: b } of ITALIAN_BLOCKS[idOf(x.id)] ?? []) {
      for (const p of x.paragraphs.slice(from, at)) out.push(plain(p), "");
      from = Math.max(from, at);
      out.push(...block(b));
    }
    for (const p of x.paragraphs.slice(from)) out.push(plain(p), "");
    return out;
  };
  const next = t.sections.find((x) => idOf(x.id) === "next");
  return [
    ...heading(t, PATH, locale),
    ...t.sections.filter((x) => idOf(x.id) !== "next").flatMap(section),
    ...quickText(quick, t.quick),
    ...(next ? section(next) : []),
  ];
}

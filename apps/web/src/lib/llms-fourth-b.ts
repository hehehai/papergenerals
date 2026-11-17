/**
 * /llms.txt and /llms-full.txt lines of the fourth batch's pages B
 * (project threads/50.md): pin, skewer, discovered attack and king and
 * queen. Kept apart from llms.ts so the batch's threads don't edit the
 * same lines; llms.ts calls these two functions.
 */
import { getIntlayer } from "intlayer";
import { plainText } from "@/content/markup";
import {
  KQK_LINE,
  KQK_PRACTICE,
  KQK_PUZZLES,
} from "@/content/endgames/king-and-queen";
import { LINE_PAGES, type LinePageId } from "@/content/tactics/lines";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import { quickText } from "./llms-quick";

const s = (v: unknown) => String(v);
const url = (path: string, locale: AppLocale) => absoluteUrl(path, locale);
const paras = (items: readonly unknown[]) =>
  items.flatMap((p) => [plainText(s(p)), ""]);

function texts(locale: AppLocale) {
  return {
    pin: getIntlayer("tactics-pin-page", locale),
    skewer: getIntlayer("tactics-skewer-page", locale),
    discovered: getIntlayer("tactics-discovered-page", locale),
    kq: getIntlayer("king-and-queen-page", locale),
  };
}

const LINE_KEYS: [LinePageId, "pin" | "skewer" | "discovered"][] = [
  ["pin", "pin"],
  ["skewer", "skewer"],
  ["discovered-attack", "discovered"],
];

/** The link lines (guides). */
export function fourthBatchBLinks(locale: AppLocale): string[] {
  const t = texts(locale);
  const line = (title: unknown, path: string, about: unknown) =>
    `- [${s(title)}](${url(path, locale)}): ${s(about)}`;
  return [
    ...LINE_KEYS.map(([id, k]) =>
      line(t[k].title, LINE_PAGES[id].path, t[k].meta.description)
    ),
    line(t.kq.title, "/endgames/chess/king-and-queen", t.kq.meta.description),
  ];
}

/** The four pages in full (same words as the pages, puzzles with their answers). */
export function fourthBatchBFull(locale: AppLocale): string[] {
  const t = texts(locale);
  const h = getIntlayer("llms", locale);
  const colon = s(h.colon);
  const heading = (title: unknown, path: string, lead: unknown) => [
    `### ${s(title)}`,
    "",
    url(path, locale),
    "",
    plainText(s(lead)),
    "",
  ];
  const section = (title: unknown, body: string[]) => [
    `#### ${s(title)}`,
    "",
    ...body,
  ];
  const lines = LINE_KEYS.flatMap(([id, k]) => {
    const c = t[k];
    const page = LINE_PAGES[id];
    return [
      ...heading(c.title, page.path, c.lead),
      ...c.sections.flatMap((sec) =>
        section(sec.heading, paras(sec.paragraphs))
      ),
      ...section(c.puzzlesHeading, [
        ...paras([c.puzzlesIntro]),
        ...page.puzzles.flatMap((p, i) => [
          `${i + 1}. ${s(c.puzzles[i]!.title)} — ${s(h.puzzle)}${colon}${s(
            p.goal === "mate" ? c.promptMate : c.promptPiece
          )} FEN: ${p.fen} · ${s(h.answer)}${colon}${p.answer}`,
          "",
        ]),
      ]),
      ...quickText(h.quick, c.quick),
      ...section(c.next.heading, paras(c.next.paragraphs)),
    ];
  });
  const q = t.kq;
  const line = KQK_LINE.san
    .map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}.${m}` : m))
    .join(" ");
  return [
    ...lines,
    ...heading(q.title, "/endgames/chess/king-and-queen", q.lead),
    ...q.sections.flatMap((sec) => [
      ...section(sec.heading, paras(sec.paragraphs)),
      ...(sec.id === "replay"
        ? [`FEN: ${KQK_LINE.figure.fen} · ${line}`, ""]
        : []),
      ...(sec.id === "stalemate"
        ? (["next", "edge", "corner"] as const).flatMap((k) => [
            `${s(q.puzzles[k].title)}${colon}FEN: ${KQK_PUZZLES[k].fen} · ${s(h.answer)}${colon}${KQK_PUZZLES[k].san}`,
            "",
          ])
        : []),
      ...(sec.id === "practice"
        ? KQK_PRACTICE.flatMap((p) => [
            `- ${s(q.practice[p.id].title)}${colon}FEN: ${p.figure.fen} · ${s(
              q.practice.fastest({ n: String(p.mateIn) })
            )}`,
          ]).concat([""])
        : []),
    ]),
    ...quickText(h.quick, q.quick),
    ...section(q.next.heading, paras(q.next.paragraphs)),
  ];
}

import { getIntlayer } from "intlayer";
import { type AppLocale, absoluteUrl } from "@/lib/i18n";
import {
  KQK_LINE,
  KQK_PRACTICE,
  KQK_PUZZLES,
} from "@/content/endgames/king-and-queen";
import { LINE_PAGES, type LinePageId } from "@/content/tactics/lines";
import { ITALIAN_LINE } from "@/content/openings/chess";
import {
  FORK_PUZZLES,
  TACTIC_IDS,
  TACTIC_PUZZLES,
} from "@/content/tactics/chess";
import { quickText } from "./llms-quick";
import { HEAD, type Texts } from "./llms-words";
import { plain, paras, section, prose, heading, numbered } from "./llms-format";

function pageTexts(locale: AppLocale) {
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

export function lineTacticsLinks(locale: AppLocale): string[] {
  const t = pageTexts(locale);
  const line = (title: unknown, path: string, about: unknown) =>
    `- [${title}](${absoluteUrl(path, locale)}): ${about}`;
  return [
    ...LINE_KEYS.map(([id, k]) =>
      line(t[k].title, LINE_PAGES[id].path, t[k].meta.description)
    ),
    line(t.kq.title, "/endgames/chess/king-and-queen", t.kq.meta.description),
  ];
}

/** The four pages in full (same words as the pages, puzzles with their answers). */
export function lineTacticsFull(locale: AppLocale): string[] {
  const t = pageTexts(locale);
  const h = HEAD[locale];
  const colon = String(h.colon);
  const lines = LINE_KEYS.flatMap(([id, k]) => {
    const c = t[k];
    const page = LINE_PAGES[id];
    return [
      ...heading(c, page.path, locale),
      ...c.sections.flatMap(prose),
      ...section(c.puzzlesHeading, [
        ...paras([c.puzzlesIntro]),
        ...page.puzzles.flatMap((p, i) => [
          `${i + 1}. ${c.puzzles[i]!.title} — ${h.puzzle}${colon}${String(
            p.goal === "mate" ? c.promptMate : c.promptPiece
          )} FEN: ${p.fen} · ${h.answer}${colon}${p.answer}`,
          "",
        ]),
      ]),
      ...quickText(h.quick, c.quick),
      ...prose(c.next),
    ];
  });
  const q = t.kq;
  const line = numbered(KQK_LINE.san, "");
  return [
    ...lines,
    ...heading(q, "/endgames/chess/king-and-queen", locale),
    ...q.sections.flatMap((sec) => [
      ...prose(sec),
      ...(sec.id === "replay"
        ? [`FEN: ${KQK_LINE.figure.fen} · ${line}`, ""]
        : []),
      ...(sec.id === "stalemate"
        ? (["next", "edge", "corner"] as const).flatMap((k) => [
            `${q.puzzles[k].title}${colon}FEN: ${KQK_PUZZLES[k].fen} · ${h.answer}${colon}${KQK_PUZZLES[k].san}`,
            "",
          ])
        : []),
      ...(sec.id === "practice"
        ? KQK_PRACTICE.flatMap((p) => [
            `- ${q.practice[p.id].title}${colon}FEN: ${p.figure.fen} · ${String(
              q.practice.fastest({ n: String(p.mateIn) })
            )}`,
          ]).concat([""])
        : []),
    ]),
    ...quickText(h.quick, q.quick),
    ...prose(q.next),
  ];
}

/** Chess tactics, forks and openings in full (puzzles with their answers). */
export function chessGuides(t: Texts): string[] {
  const { h, locale } = t;
  const colon = h.colon;
  const puzzle = (fen: string, answer: string, prompt: unknown) =>
    `${h.puzzle}${colon}${prompt} FEN: ${fen} · ${h.answer}${colon}${answer}`;
  const c = t.tactics;
  const f = t.fork;
  const o = t.openings;
  return [
    ...heading(c, "/tactics/chess", locale),
    ...prose(c.intro),
    ...TACTIC_IDS.flatMap((id, i) => {
      const w = c.tactics[i]!;
      const p = TACTIC_PUZZLES[id];
      return [
        ...section(`${i + 1}. ${w.name} (${w.other})`, paras(w.paragraphs)),
        `${c.spotLabel}${colon}${plain(w.spot)}`,
        "",
        puzzle(
          p.fen,
          p.answer,
          p.goal === "mate" ? c.promptMate : c.promptPiece
        ),
        "",
      ];
    }),
    ...prose(c.find),
    ...prose(c.practice),
    ...heading(f, "/tactics/chess/fork", locale),
    ...prose(f.what),
    ...f.kinds.flatMap(prose),
    ...prose(f.others),
    ...prose(f.defend),
    `#### ${f.puzzlesHeading}`,
    "",
    ...FORK_PUZZLES.flatMap((p, i) => [
      `${i + 1}. ${f.puzzles[i]!.title} — ${puzzle(p.fen, p.answer, f.prompt)}`,
      "",
    ]),
    ...heading(o, "/openings/chess", locale),
    ...o.sections
      .filter((sec) => sec.id !== "next")
      .flatMap((sec) => [
        ...prose(sec),
        ...(sec.id === "white"
          ? [
              numbered(ITALIAN_LINE.san, ""),
              "",
              `#### ${o.italian.movesTitle}`,
              "",
              ...o.italian.moves.map((m) => `- ${plain(m)}`),
              "",
            ]
          : []),
      ]),
  ];
}

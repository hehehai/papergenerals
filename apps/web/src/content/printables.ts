/**
 * /printables 打印资料: the PDFs under public/printables/ and their preview
 * pictures under public/images/printables/, made by
 * scripts/printables.mjs from the dev page /dev/print (docs/内容页开发.md
 * §9). Logic only: the words of the page are in
 * components/features/printables/printables.content.ts, the words printed
 * on the sheets in components/features/printables/print-sheets.tsx.
 *
 * `printables.json` (written by the script) records each file's size and
 * page count and each preview's size: the page shows them, a test checks
 * every file listed here exists.
 */
import made from "./printables.json";

export const PAPERS = ["a4", "letter"] as const;
export type Paper = (typeof PAPERS)[number];

/** Paper sizes in millimetres (portrait). */
export const PAPER_MM: Record<Paper, { w: number; h: number }> = {
  a4: { w: 210, h: 297 },
  letter: { w: 215.9, h: 279.4 },
};

export type PrintableKind =
  | "play"
  | "coloring"
  | "template"
  | "certificate"
  | "reference";

export interface Printable {
  /** File name stem and anchor (`xiangqi-print-and-play`). */
  id: string;
  kind: PrintableKind;
  /** The sheets on the dev page, in page order (one per printed page). */
  sheets: readonly string[];
  /** Pages shown side by side in the preview picture (0-based). */
  preview: readonly number[];
  /** Printed in one language (certificates, cheat sheets); others are bilingual. */
  lang?: "zh" | "en";
  landscape?: boolean;
}

/**
 * Everything on /printables, in page order. A certificate exists once per
 * language (`certificate-xiangqi-zh`, `-en`): the page shows the reader's
 * language and links the other.
 */
export const PRINTABLES: readonly Printable[] = [
  {
    id: "xiangqi-print-and-play",
    kind: "play",
    sheets: ["xiangqi-board", "xiangqi-classic", "xiangqi-forest"],
    preview: [0, 1, 2],
  },
  {
    id: "chess-print-and-play",
    kind: "play",
    sheets: ["chess-board", "chess-classic", "chess-forest"],
    preview: [0, 1, 2],
  },
  {
    id: "xiangqi-lunar-new-year",
    kind: "play",
    sheets: ["xiangqi-board-festive", "xiangqi-heroes-festive"],
    preview: [0, 1],
  },
  {
    id: "coloring-xiangqi",
    kind: "coloring",
    sheets: ["coloring-heroes"],
    preview: [0],
  },
  {
    id: "coloring-chess",
    kind: "coloring",
    sheets: ["coloring-dinos"],
    preview: [0],
  },
  {
    id: "blank-pieces",
    kind: "template",
    sheets: ["blank-xiangqi", "blank-chess", "blank-big"],
    preview: [0, 2],
  },
  // One-page cheat sheets (cheat-sheets.tsx; landing page
  // /printables/chess-cheat-sheet). One file per game and language; the ids
  // are written out because scripts/printables.mjs reads them from here.
  {
    id: "chess-cheat-sheet-zh",
    kind: "reference",
    sheets: ["cheat-chess-zh"],
    preview: [0],
    lang: "zh",
  },
  {
    id: "chess-cheat-sheet-en",
    kind: "reference",
    sheets: ["cheat-chess-en"],
    preview: [0],
    lang: "en",
  },
  {
    id: "xiangqi-cheat-sheet-zh",
    kind: "reference",
    sheets: ["cheat-xiangqi-zh"],
    preview: [0],
    lang: "zh",
  },
  {
    id: "xiangqi-cheat-sheet-en",
    kind: "reference",
    sheets: ["cheat-xiangqi-en"],
    preview: [0],
    lang: "en",
  },
  ...(["xiangqi", "chess"] as const).flatMap((game) =>
    (["zh", "en"] as const).map((lang): Printable => ({
      id: `certificate-${game}-${lang}`,
      kind: "certificate",
      sheets: [`certificate-${game}`],
      preview: [0],
      lang,
      landscape: true,
    }))
  ),
];

export const printableById = (id: string) =>
  PRINTABLES.find((p) => p.id === id);

/** Where a printable's PDF is (`/printables/chess-print-and-play-a4.pdf`). */
export const pdfPath = (id: string, paper: Paper) =>
  `/printables/${id}-${paper}.pdf`;

/** Its preview picture (`/images/printables/chess-print-and-play.webp`). */
export const previewPath = (id: string) => `/images/printables/${id}.webp`;

export interface MadeFile {
  /** Pages in the PDF. */
  pages: number;
  /** Bytes of each paper size's PDF. */
  bytes: Record<Paper, number>;
  /** The preview picture (CSS px; the file is 2 × as large). */
  preview: { width: number; height: number };
}

const MADE = made as Record<string, MadeFile>;

/** What the script made for a printable (null before the first run). */
export const madeFile = (id: string): MadeFile | null => MADE[id] ?? null;

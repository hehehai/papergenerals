/**
 * /rules/xiangqi/pieces 象棋棋子 (第四批 C, project threads/51.md): the seven
 * pieces' names (both sides' characters, pinyin, English names, WXF
 * letters), the board's parts and a 「试一试」 board. Logic only — the
 * words are in xiangqi-pieces.content.ts (`xiangqi-pieces-page`).
 *
 * Names follow en.wikipedia 「Xiangqi」 (Pieces, Board) and zh.wikipedia
 * 「象棋」; 车 read jū as a xiangqi piece: zdic.net. Values: XIANGQI_VALUES
 * (the same table as /chess-piece-values#xiangqi).
 *
 * English pages may only show the 汉字 already in the English glyph fonts
 * (scripts/fonts.mjs: 帅仕相马车炮兵将士象卒…). The traditional forms
 * (帥 傌 俥 砲…) are drawn as text in the reading font (font-read, system
 * CJK), never in the handwriting faces, and live here (i18n-keep), not in a
 * dictionary — so the English glyph subsets don't grow.
 */
import type { XiangqiPieceType } from "@papergenerals/game";
import { pt, xmv, xpos } from "./coords";
import type { Figure, Puzzle } from "./types";

export interface PieceName {
  type: XiangqiPieceType;
  /** Pieces per side. */
  count: number;
  /** Pinyin of the red / black character (same when one). */
  pinyin: { r: string; b: string };
  /** Traditional characters on many sets (red, black). */
  traditional: { r: string; b: string };
  /** WXF letter (English move notation: C2.5). */
  wxf: string;
  /** Anchor of the piece's section on /rules/xiangqi. */
  rules: string;
}

/** In the order of the rules page's table (general first, soldier last). */
export const PIECE_NAMES_TABLE: PieceName[] = [
  {
    type: "K",
    count: 1,
    pinyin: { r: "shuài", b: "jiàng" },
    traditional: { r: "帥", b: "將" }, // i18n-keep: traditional piece characters
    wxf: "K",
    rules: "general",
  },
  {
    type: "A",
    count: 2,
    pinyin: { r: "shì", b: "shì" },
    traditional: { r: "仕", b: "士" }, // i18n-keep: traditional piece characters
    wxf: "A",
    rules: "general",
  },
  {
    type: "B",
    count: 2,
    pinyin: { r: "xiàng", b: "xiàng" },
    traditional: { r: "相", b: "象" }, // i18n-keep: traditional piece characters
    wxf: "E",
    rules: "elephant",
  },
  {
    type: "N",
    count: 2,
    pinyin: { r: "mǎ", b: "mǎ" },
    traditional: { r: "傌", b: "馬" }, // i18n-keep: traditional piece characters
    wxf: "H",
    rules: "horse",
  },
  {
    type: "R",
    count: 2,
    pinyin: { r: "jū", b: "jū" },
    traditional: { r: "俥", b: "車" }, // i18n-keep: traditional piece characters
    wxf: "R",
    rules: "chariot",
  },
  {
    type: "C",
    count: 2,
    pinyin: { r: "pào", b: "pào" },
    traditional: { r: "炮", b: "砲" }, // i18n-keep: traditional piece characters
    wxf: "C",
    rules: "cannon",
  },
  {
    type: "P",
    count: 5,
    pinyin: { r: "bīng", b: "zú" },
    traditional: { r: "兵", b: "卒" }, // i18n-keep: traditional piece characters
    wxf: "P",
    rules: "soldier",
  },
];

/** The forest set's picture of a piece (public/pieces/, CC BY 4.0, /pieces). */
export const forestPiece = (side: "red" | "black", type: XiangqiPieceType) =>
  `/pieces/xiangqi/forest/${side}_${FOREST_NAMES[type]}.svg`;
const FOREST_NAMES: Record<XiangqiPieceType, string> = {
  K: "king",
  A: "advisor",
  B: "elephant",
  N: "horse",
  R: "chariot",
  C: "cannon",
  P: "pawn",
};

/**
 * 「试一试」: Red to move wins the black chariot. Three red pieces seem to
 * reach something, only one really can: the horse on b5 "attacks" the
 * chariot on d6, but the black soldier on c5 hobbles its leg; the elephant
 * on g4 "attacks" the soldier on e6, but may not cross the river; the
 * cannon on d0 jumps its own advisor on d2 (the screen) and takes the
 * chariot. Checked like a daily ★★ puzzle (content/puzzles/check.ts: the
 * only move that wins anything); Pikafish record in project
 * threads/51-files/engine.md.
 */
export const PIECES_PUZZLE: Puzzle = {
  id: "xiangqi-pieces-try",
  variant: "xiangqi",
  fen: xpos("w", "Kf0 Ad2 Cd0 Nb5 Bg4", "ke9 ae8 bc9 rd6 pc5 pe6 pi6"),
  solution: [xmv("d0d6")],
};

/** The decoys of the puzzle (the page names them in the answer). */
export const PIECES_PUZZLE_DECOYS = {
  horse: { from: pt("b5"), to: pt("d6") },
  elephant: { from: pt("g4"), to: pt("e6") },
};

/**
 * The board's parts: the two palaces (green) and the river (blue box),
 * on the starting position.
 */
export const BOARD_FIGURE: Figure = {
  id: "xiangqi-board-parts",
  variant: "xiangqi",
  fen: "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w",
  marks: [
    { kind: "zone", from: pt("d0"), to: pt("f2"), color: "green" },
    { kind: "zone", from: pt("d7"), to: pt("f9"), color: "green" },
    // the river is the strip between lines 4 and 5 (half a point each way: the
    // banks themselves are not in the river)
    { kind: "zone", from: [0, 4.5], to: [8, 4.5], color: "blue" },
  ],
};

export const XIANGQI_PIECES_FIGURES: Figure[] = [
  BOARD_FIGURE,
  { id: PIECES_PUZZLE.id, variant: "xiangqi", fen: PIECES_PUZZLE.fen },
];

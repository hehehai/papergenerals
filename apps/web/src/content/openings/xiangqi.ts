/**
 * /openings/xiangqi 象棋开局入门 (第五批, project threads/64.md): the
 * Central Cannon vs Screen Horses main line the page replays, the
 * 「炮打中兵」 line it warns about, the first moves of the four openings,
 * two beginner traps (an early chariot leaves its horse unguarded; the
 * central cannon grabs a guarded soldier) and the pictures along them.
 *
 * Moves in ICCS only (`h2e2` = 炮二平五); the page writes them with our own
 * rules — 炮二平五 on Chinese pages, WXF (C2.5) on English ones
 * (`xiangqiLabels`). Tests: every move is legal, every picture is the
 * position after its ply, both 「试一试」 boards win material with one move
 * only (the daily ★★ checks). Every 「好 / 不好」 on the page was checked
 * with Pikafish and the chessdb.cn cloud book: project
 * threads/64-files/engine.md. Words: openings-xiangqi.content.ts.
 */
import {
  applyMove,
  boardFromFen,
  type Move,
  notation,
  positionKey,
  wxfNotation,
} from "@papergenerals/game";
import type { BoardMark } from "@/game/board-scene";
import { pt, xmv } from "../coords";
import type { Figure, Puzzle } from "../types";

export const XIANGQI_START =
  "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w";

export interface XiangqiLine {
  id:
    | "screen-horses"
    | "center-pawn"
    | "first-moves"
    | "early-chariot"
    | "rook-trap"
    | "pawn-trap";
  /** From the starting position, in ICCS. */
  moves: string;
}

const line = (id: XiangqiLine["id"], moves: string): XiangqiLine => ({
  id,
  moves,
});

/**
 * 中炮对屏风马: 炮二平五 马8进7 马二进三 车9平8 车一平二 马2进3 兵七进一
 * 卒7进1 车二进六 炮8平9 (中炮过河车对屏风马平炮兑车) — every move is the
 * cloud book's first choice or level with it.
 */
export const SCREEN_HORSES_LINE = line(
  "screen-horses",
  "h2e2 h9g7 h0g2 i9h9 i0h0 b9c7 c3c4 g6g5 h0h6 h7i7"
);

/**
 * 顺炮 and 炮打中兵 (the beginner's trap on en.wikipedia 「Xiangqi」,
 * Openings): 炮二平五 炮8平5 炮五进四 士4进5 马二进三 马8进7 炮五退二
 * 车9平8. The pawn is free, but Red's edge after 1…炮8平5 is gone.
 */
export const CENTER_PAWN_LINE = line(
  "center-pawn",
  "h2e2 h7e7 e2e6 d9e8 h0g2 h9g7 e6e4 i9h9"
);

/** 车一进一? 炮8进7: the chariot steps up and the horse behind it hangs. */
export const EARLY_CHARIOT_LINE = line("early-chariot", "i0i1 h7h0");

/**
 * The first 「试一试」: 兵七进一 马2进3 马八进七 车9进1? and Red to play
 * 炮二进七 (with Black's b9 horse out, nothing else wins anything).
 */
export const ROOK_TRAP_LINE = line("rook-trap", "c3c4 b9c7 b0c2 i9i8");

/**
 * The second: 炮二平五 马8进7 马八进七 车9平8 炮五进四? and Black to play
 * 马7进5 (with Red's left horse out, Black's cannon can't take it instead).
 */
export const PAWN_TRAP_LINE = line("pawn-trap", "h2e2 h9g7 b0c2 i9h9 e2e6");

export const XIANGQI_LINES = [
  SCREEN_HORSES_LINE,
  CENTER_PAWN_LINE,
  EARLY_CHARIOT_LINE,
  ROOK_TRAP_LINE,
  PAWN_TRAP_LINE,
];

/** A line's moves for the replay board. */
export const lineMoves = (l: XiangqiLine): Move[] =>
  l.moves.split(" ").map(xmv);

/** The position after the first `ply` moves of a line. */
export function positionAfter(l: XiangqiLine, ply: number): string {
  let { board, turn } = boardFromFen(XIANGQI_START);
  for (const m of lineMoves(l).slice(0, ply)) {
    board = applyMove(board, m).board;
    turn = turn === "r" ? "b" : "r";
  }
  return positionKey(board, turn);
}

const cache = new Map<string, string[]>();

/** What the page writes for each ply of a line: 炮二平五 / C2.5. */
export function xiangqiLabels(
  l: XiangqiLine,
  locale: "zh" | "en" | "ja"
): string[] {
  const key = `${l.moves}:${locale}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const write = locale === "zh" ? notation : wxfNotation;
  let { board } = boardFromFen(XIANGQI_START);
  const labels = lineMoves(l).map((m) => {
    const label = write(board, m);
    board = applyMove(board, m).board;
    return label;
  });
  cache.set(key, labels);
  return labels;
}

/** A move written in a language from a position (a puzzle's answer). */
export function moveLabel(fen: string, move: Move, locale: "zh" | "en" | "ja") {
  const { board } = boardFromFen(fen);
  return locale === "zh" ? notation(board, move) : wxfNotation(board, move);
}

const arrow = (
  from: string,
  to: string,
  color: "orange" | "blue" | "red" | "green" = "orange"
): BoardMark => ({ kind: "arrow", from: pt(from), to: pt(to), color });
const ring = (
  at: string,
  color: "orange" | "blue" | "red" | "green" = "red"
): BoardMark => ({ kind: "ring", at: at.split(" ").map(pt), color });

/** A picture on a line: the position after `ply` moves of `line`. */
export interface XiangqiOpeningFigure extends Figure {
  line: XiangqiLine["id"];
  ply: number;
}

const fig = (
  id: string,
  l: XiangqiLine,
  ply: number,
  extra: Partial<Figure> = {}
): XiangqiOpeningFigure => ({
  id,
  variant: "xiangqi",
  line: l.id,
  ply,
  fen: positionAfter(l, ply),
  ...(ply > 0 && {
    lastMove: lineMoves(l)[ply - 1],
  }),
  ...extra,
});

/** The four first moves the page shows (one line each, from the start). */
export const CENTRAL_CANNON_FIRST = line("first-moves", "h2e2");
export const ELEPHANT_FIRST = line("first-moves", "g0e2");
export const PAWN_FIRST = line("first-moves", "c3c4");

export const XIANGQI_OPENING_FIGURES: XiangqiOpeningFigure[] = [
  // 1. 炮二平五: the cannon aims down the middle file at the soldier and
  // the general behind it.
  fig("xq-opening-central-cannon", CENTRAL_CANNON_FIRST, 1, {
    marks: [arrow("e2", "e6"), ring("e6")],
  }),
  // After 马2进3 (ply 6): both black horses guard the middle soldier — the
  // "screen"; Red's cannon, horse and chariot are out.
  fig("xq-opening-screen-horses", SCREEN_HORSES_LINE, 6, {
    marks: [
      arrow("g7", "e6", "blue"),
      arrow("c7", "e6", "blue"),
      ring("c7 g7", "blue"),
      ring("h0", "green"),
    ],
  }),
  // 1. 相三进五: the elephant to the middle, next to the general.
  fig("xq-opening-elephant", ELEPHANT_FIRST, 1, {
    marks: [ring("e2", "green")],
  }),
  // 1. 兵七进一: the soldier steps up and the horse's road opens.
  fig("xq-opening-pawn", PAWN_FIRST, 1, {
    marks: [
      ring("c4", "green"),
      arrow("b0", "c2", "green"),
      arrow("c2", "d4", "green"),
    ],
  }),
  // 车一进一?: the horse on h0 has lost its guard; 炮8进7 takes it.
  fig("xq-opening-early-chariot", EARLY_CHARIOT_LINE, 1, {
    marks: [arrow("h7", "h0", "red"), ring("h0")],
  }),
];

/**
 * 「试一试」 1 (Red to move): after 兵七进一 马2进3 马八进七 车9进1?, the black horse on h9
 * has nobody guarding it: 炮二进七 jumps the black cannon and takes it.
 */
export const ROOK_TRAP_PUZZLE: Puzzle = {
  id: "xq-opening-try-rook",
  variant: "xiangqi",
  fen: positionAfter(ROOK_TRAP_LINE, 4),
  solution: [xmv("h2h9")],
};

/**
 * 「试一试」 2 (Black to move, the board turns round): after 炮二平五 马8进7
 * 马八进七 车9平8 炮五进四?, the red cannon has taken a soldier the horse guards:
 * 马7进5 takes the cannon.
 */
export const PAWN_TRAP_PUZZLE: Puzzle = {
  id: "xq-opening-try-pawn",
  variant: "xiangqi",
  fen: positionAfter(PAWN_TRAP_LINE, 5),
  solution: [xmv("g7e6")],
};

export const XIANGQI_OPENING_PUZZLES = [ROOK_TRAP_PUZZLE, PAWN_TRAP_PUZZLE];

/**
 * Moves the paragraphs quote that aren't on a board above, each from the
 * start: the other first moves (炮八平五, 相七进五, 兵三进一, 马二进三),
 * the general stepping up (帅五进一), the horse jumping out and back
 * (马二进三 … 马三退二) and the reply to the Pawn Opening (炮2平3). Tests:
 * every move written in the page's words is one of these lines' moves.
 */
export const MENTIONED_LINES: XiangqiLine[] = [
  line("first-moves", "b2e2"),
  line("first-moves", "c0e2"),
  line("first-moves", "g3g4"),
  line("first-moves", "h0g2 h9g7 g2h0"),
  line("first-moves", "e0e1"),
  line("first-moves", "c3c4 b7c7"),
  CENTRAL_CANNON_FIRST,
  ELEPHANT_FIRST,
];

/** Every picture of the page, for ALL_FIGURES (the puzzles' too). */
export const XIANGQI_OPENING_ALL_FIGURES: Figure[] = [
  ...XIANGQI_OPENING_FIGURES,
  { id: ROOK_TRAP_PUZZLE.id, variant: "xiangqi", fen: ROOK_TRAP_PUZZLE.fen },
  {
    id: PAWN_TRAP_PUZZLE.id,
    variant: "xiangqi",
    fen: PAWN_TRAP_PUZZLE.fen,
    orientation: "b",
  },
];

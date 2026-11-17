/**
 * The three "line" tactics pages of the fourth batch (project threads/50.md,
 * docs/内容页开发.md §7b): /tactics/chess/pin 牵制, /tactics/chess/skewer
 * 串击 and /tactics/chess/discovered-attack 闪击 (with 闪将 and 双将).
 *
 * - Pictures: small positions made for the pages (and two from a real
 *   opening); what the words say about each — 「白方赢一个子」, 「马走开就丢后」
 *   — was checked with Stockfish (threads/50-files/engine/). Where a picture
 *   of /tactics/chess already shows the idea, the page uses it again.
 * - Puzzles: from the lichess.org open puzzle database (CC0), like those of
 *   /tactics/chess and /tactics/chess/fork: the position after the
 *   opponent's move, counters reset to 「0 1」. Every one passes the 每日一题
 *   checks (tests) and Stockfish's first choice is the answer by a wide
 *   margin (threads/50-files/engine/).
 *
 * Words: tactics-pin.content.ts, tactics-skewer.content.ts,
 * tactics-discovered.content.ts (`figures` and `puzzles` in the order
 * of the lists below; the tests check the ids).
 */
import type { BoardMark } from "@/game/board-scene";
import { cmv, sq, sqs } from "../coords";
import type { Figure } from "../types";
import { TACTIC_FIGURES, type TacticPuzzle } from "./chess";

const moves = (uci: string) => uci.split(" ").map(cmv);
const arrow = (
  from: string,
  to: string,
  color: "orange" | "blue" | "red" | "green" = "orange"
): BoardMark => ({ kind: "arrow", from: sq(from), to: sq(to), color });
const ring = (
  at: string,
  color: "orange" | "blue" | "red" = "red"
): BoardMark => ({ kind: "ring", at: sqs(at), color });
const fig = (
  id: string,
  fen: string,
  marks: BoardMark[],
  lastMove?: string
): Figure => ({
  id,
  variant: "chess",
  fen,
  marks,
  ...(lastMove && { lastMove: cmv(lastMove) }),
});

export type LinePageId = "pin" | "skewer" | "discovered-attack";

/** Where a picture goes: after paragraph `after` of section `section`. */
export interface LineFigure {
  figure: Figure;
  section: string;
  after: number;
}

export interface LinePage {
  /** The page's path. */
  path: string;
  /** The sections, in order (the dictionary's `sections` have these ids). */
  sections: string[];
  figures: LineFigure[];
  puzzles: TacticPuzzle[];
}

// ------------------------------------------------------------------ pin
const PIN_FIGURES: LineFigure[] = [
  // The bishop pins the knight to the king (the picture of /tactics/chess).
  { figure: TACTIC_FIGURES.pin, section: "what", after: 1 },
  // The bishop pins the knight to the queen: the knight may move, but then
  // Bxd8. Stockfish: Black to move is fine (the queen steps off the line).
  {
    figure: fig(
      "pin-relative",
      "r2q2k1/ppp2ppp/5n2/6B1/8/7P/PPQ2PP1/R5K1 b - - 0 1",
      [arrow("g5", "d8"), ring("f6", "blue"), ring("d8")],
      "c1g5"
    ),
    section: "kinds",
    after: 2,
  },
  // The pinned knight is attacked again, by a pawn: it is lost.
  {
    figure: fig(
      "pin-attack",
      "4k3/1p3ppp/2n5/1B1P4/8/8/5PPP/6K1 b - - 0 1",
      [arrow("b5", "e8"), arrow("d5", "c6"), ring("c6")],
      "d4d5"
    ),
    section: "use",
    after: 1,
  },
  // Ruy Lopez, Steinitz Defence: 4...Bd7 stands between the knight and the king.
  {
    figure: fig(
      "pin-unpin",
      "r2qkbnr/pppb1ppp/2np4/1B2p3/3PP3/5N2/PPP2PPP/RNBQK2R w KQkq - 1 5",
      [arrow("b5", "c6"), ring("d7", "blue")],
      "c8d7"
    ),
    section: "escape",
    after: 1,
  },
];

const PIN_PUZZLES: TacticPuzzle[] = [
  {
    id: "pin-try-rook",
    fen: "8/1p6/6R1/pk2n3/8/2K5/8/8 w - - 0 1",
    solution: moves("g6g5 b5c6 g5e5"),
    goal: "material",
    answer: "1. Rg5 Kc6 2. Rxe5",
    ref: "F1Ury",
  },
  {
    id: "pin-try-bishop",
    fen: "2B5/8/2n5/5K2/1p6/1P3k2/8/8 w - - 0 1",
    solution: moves("c8b7 f3g3 b7c6"),
    goal: "material",
    answer: "1. Bb7 Kg3 2. Bxc6",
    ref: "KUF0S",
  },
  {
    id: "pin-try-rook-pinned",
    fen: "8/8/8/1k6/1prP4/8/1KB5/8 w - - 0 1",
    solution: moves("c2d3 b5a4 d3c4"),
    goal: "material",
    answer: "1. Bd3 Ka4 2. Bxc4",
    ref: "m8aib",
  },
  {
    id: "pin-try-queen",
    fen: "8/8/4k3/8/4q3/6RP/5P2/6K1 w - - 0 1",
    solution: moves("g3e3 e4e3 f2e3"),
    goal: "material",
    answer: "1. Re3 Qxe3 2. fxe3",
    ref: "gBgCl",
  },
  {
    id: "pin-try-mate",
    fen: "7k/6bp/8/8/3Q4/5q2/6p1/1KR5 w - - 0 1",
    solution: moves("c1c8 f3f8 c8f8"),
    goal: "mate",
    answer: "1. Rc8+ Qf8 2. Rxf8#",
    ref: "50x0T",
  },
];

// ------------------------------------------------------------------ skewer
const SKEWER_FIGURES: LineFigure[] = [
  // The rook checks, the rook behind the king is lost (/tactics/chess).
  { figure: TACTIC_FIGURES.skewer, section: "what", after: 1 },
  // The bishop checks along the long diagonal; the queen is behind the king.
  {
    figure: fig(
      "skewer-bishop",
      "8/6q1/8/4k3/8/2B5/5PPP/6K1 b - - 0 1",
      [arrow("c3", "e5"), arrow("e5", "g7", "red"), ring("g7")],
      "a1c3"
    ),
    section: "kinds",
    after: 1,
  },
  // No check: the bishop attacks the queen, the rook is behind her.
  {
    figure: fig(
      "skewer-relative",
      "1kr4r/ppp2p1p/6p1/4q3/8/2BQ4/PP3PPP/R5K1 b - - 0 1",
      [arrow("c3", "e5"), arrow("e5", "h8", "red"), ring("h8")],
      "d2c3"
    ),
    section: "kinds",
    after: 3,
  },
];

const SKEWER_PUZZLES: TacticPuzzle[] = [
  {
    id: "skewer-try-rook",
    fen: "4R3/8/8/8/5k2/8/2K5/5r2 w - - 0 1",
    solution: moves("e8f8 f4e5 f8f1"),
    goal: "material",
    answer: "1. Rf8+ Ke5 2. Rxf1",
    ref: "AcZJE",
  },
  {
    id: "skewer-try-capture",
    fen: "8/8/p7/r3k2p/7R/8/4K3/8 w - - 0 1",
    solution: moves("h4h5 e5d4 h5a5"),
    goal: "material",
    answer: "1. Rxh5+ Kd4 2. Rxa5",
    ref: "f45NE",
  },
  {
    id: "skewer-try-bishop",
    fen: "8/8/8/4K3/2kPB3/8/r7/8 w - - 0 1",
    solution: moves("e4d5 c4c3 d5a2"),
    goal: "material",
    answer: "1. Bd5+ Kc3 2. Bxa2",
    ref: "cSOBK",
  },
  {
    id: "skewer-try-queen",
    fen: "8/5K2/5Q2/8/4k3/8/8/7q w - - 0 1",
    solution: moves("f6c6 e4d3 c6h1"),
    goal: "material",
    answer: "1. Qc6+ Kd3 2. Qxh1",
    ref: "jks4I",
  },
  {
    id: "skewer-try-relative",
    fen: "3r3k/7p/8/1P2ppq1/5b2/7Q/P4B1P/5B1K w - - 0 1",
    solution: moves("f2h4 g5g6 h4d8"),
    goal: "material",
    answer: "1. Bh4 Qg6 2. Bxd8",
    ref: "H2bQu",
  },
];

// -------------------------------------------------------- discovered attack
const DISCOVERED_FIGURES: LineFigure[] = [
  // The knight checks and uncovers the bishop on the queen (/tactics/chess).
  { figure: TACTIC_FIGURES["discovered-attack"], section: "what", after: 1 },
  // 闪将: the bishop steps aside, the rook behind gives check, the bishop hits the queen.
  {
    figure: fig(
      "discovered-check",
      "4k3/5ppq/8/5B2/8/8/5PPP/4R1K1 b - - 0 1",
      [arrow("e1", "e8"), arrow("f5", "h7"), ring("h7")],
      "e4f5"
    ),
    section: "check",
    after: 1,
  },
  // 双将: knight and rook both give check (/tactics/chess).
  { figure: TACTIC_FIGURES["double-check"], section: "double", after: 1 },
];

const DISCOVERED_PUZZLES: TacticPuzzle[] = [
  {
    id: "discovered-try-pawn",
    fen: "7r/5k2/8/b2PP3/3B2K1/8/8/8 w - - 0 1",
    solution: moves("e5e6 f7g6 d4h8"),
    goal: "material",
    answer: "1. e6+ Kg6 2. Bxh8",
    ref: "Ys79y",
  },
  {
    id: "discovered-try-knight",
    fen: "7Q/3kn3/8/6KN/8/8/7q/8 w - - 0 1",
    solution: moves("h5f6 d7c6 h8h2"),
    goal: "material",
    answer: "1. Nf6+ Kc6 2. Qxh2",
    ref: "CiCrq",
  },
  {
    id: "discovered-try-king",
    fen: "8/1r6/8/2RK1k2/8/8/8/8 w - - 0 1",
    solution: moves("d5c6 f5e4 c6b7"),
    goal: "material",
    answer: "1. Kc6+ Ke4 2. Kxb7",
    ref: "GsYvl",
  },
  {
    id: "discovered-try-mate",
    fen: "8/2R5/7k/3q4/5Pp1/4B3/5K2/8 w - - 0 1",
    solution: moves("f4f5 h6h5 c7h7"),
    goal: "mate",
    answer: "1. f5+ Kh5 2. Rh7#",
    ref: "OQblr",
  },
  {
    id: "discovered-try-double",
    fen: "8/1ppk1N1R/3p1K2/1r6/p7/8/7P/8 w - - 0 1",
    solution: moves("f7e5 d7e8 h7h8"),
    goal: "mate",
    answer: "1. Ne5+ Ke8 2. Rh8#",
    ref: "uUWLR",
  },
];

export const LINE_PAGES: Record<LinePageId, LinePage> = {
  pin: {
    path: "/tactics/chess/pin",
    sections: ["what", "kinds", "use", "escape", "spot"],
    figures: PIN_FIGURES,
    puzzles: PIN_PUZZLES,
  },
  skewer: {
    path: "/tactics/chess/skewer",
    sections: ["what", "vs-pin", "kinds", "avoid"],
    figures: SKEWER_FIGURES,
    puzzles: SKEWER_PUZZLES,
  },
  "discovered-attack": {
    path: "/tactics/chess/discovered-attack",
    sections: ["what", "check", "double", "spot", "defend"],
    figures: DISCOVERED_FIGURES,
    puzzles: DISCOVERED_PUZZLES,
  },
};

/** The new pictures of the three pages (figures.ts; the reused ones are already there). */
export const LINE_FIGURES: Figure[] = Object.values(LINE_PAGES).flatMap((p) => [
  ...p.figures
    .map((f) => f.figure)
    .filter((f) => !Object.values(TACTIC_FIGURES).includes(f)),
  ...p.puzzles.map((z): Figure => ({ id: z.id, variant: "chess", fen: z.fen })),
]);

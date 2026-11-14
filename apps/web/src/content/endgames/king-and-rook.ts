/**
 * 车王杀单王 / King and rook checkmate (/endgames/chess/king-and-rook), with
 * a section on king and queen: the pictures of the box method, three
 * mate-in-one 「试一试」 (one answer each: tests; two of them have moves
 * that stalemate), and positions to play on against the computer.
 *
 * Every "wins in N moves" and "the computer's best move" on the page was
 * checked in the Syzygy / Gaviota tablebases (tablebase.lichess.ovh, dtm
 * in plies; the record is in the project's threads/33-files/engine/).
 * Words: king-and-rook.content.ts (`king-and-rook-page`).
 */
import type { BoardMark } from "@/game/board-scene";
import { cmv, sq, sqs } from "../coords";
import type { Figure, Puzzle } from "../types";

const ring = (at: string, color: "orange" | "blue" = "orange"): BoardMark => ({
  kind: "ring",
  at: sqs(at),
  color,
});
const cross = (at: string): BoardMark => ({ kind: "cross", at: sqs(at) });
const dots = (at: string): BoardMark => ({
  kind: "dots",
  at: sqs(at),
  color: "green",
});
const zone = (from: string, to: string): BoardMark => ({
  kind: "zone",
  from: sq(from),
  to: sq(to),
  color: "green",
});
const arrow = (from: string, to: string): BoardMark => ({
  kind: "arrow",
  from: sq(from),
  to: sq(to),
});

const fig = (
  id: string,
  fen: string,
  marks?: BoardMark[],
  lastMove?: string
): Figure => ({
  id,
  variant: "chess",
  fen,
  ...(marks && { marks }),
  ...(lastMove && { lastMove: cmv(lastMove) }),
});

/** The pictures, by id (the page places them by these ids). */
export const KRK_FIGURES = {
  mateEdge: fig(
    "krk-mate-edge",
    "R3k3/8/4K3/8/8/8/8/8 b - - 0 1",
    [ring("a8 e6"), cross("d8 f8 d7 e7 f7")],
    "a1a8"
  ),
  mateCorner: fig(
    "krk-mate-corner",
    "R6k/8/6K1/8/8/8/8/8 b - - 0 1",
    [ring("a8 g6"), cross("g8 g7 h7")],
    "a1a8"
  ),
  box: fig("krk-box", "8/8/5k2/8/3R4/8/1K6/8 b - - 0 1", [
    zone("e5", "h8"),
    ring("d4"),
  ]),
  king: fig("krk-king", "8/8/5k2/8/3R4/4K3/8/8 w - - 0 1", [
    zone("e5", "h8"),
    ring("d4 e3"),
  ]),
  shrink: fig(
    "krk-shrink",
    "8/8/5k2/8/4R3/4K3/8/8 b - - 1 1",
    [zone("f5", "h8"), ring("e4 e3")],
    "d4e4"
  ),
  wait: fig("krk-wait", "5k2/R7/4K3/8/8/8/8/8 w - - 0 1", [
    ring("a7 e6"),
    arrow("a7", "b7"),
  ]),
  stalemate: fig(
    "krk-stalemate",
    "k7/1RK5/8/8/8/8/8/8 b - - 1 1",
    [ring("b7"), cross("a7 b8")],
    "b1b7"
  ),
  start: fig("krk-start", "8/8/8/4k3/8/8/8/3K3R w - - 0 1"),
  // The practice positions without the lesson's marks (no arrow, no box: no hints).
  practiceEasy: fig("krk-practice-easy", "5k2/R7/4K3/8/8/8/8/8 w - - 0 1"),
  practiceMiddle: fig("krk-practice-middle", "8/8/5k2/8/3R4/4K3/8/8 w - - 0 1"),
  queenBox: fig("kq-box", "8/8/4k3/8/3Q4/8/8/3K4 b - - 0 1", [
    ring("d4"),
    cross("d5 d6 d7 e5 f6"),
    dots("f5 e7 f7"),
  ]),
  queenStalemate: fig("kq-stalemate", "k7/8/1Q6/8/8/8/8/3K4 b - - 0 1", [
    ring("b6"),
    cross("a7 b7 b8"),
  ]),
  queenStart: fig("kq-start", "8/8/4k3/8/8/8/8/3QK3 w - - 0 1"),
} satisfies Record<string, Figure>;

/** White to move and mate in one (one answer each, tests). */
export const KRK_PUZZLES = {
  /** The kings face each other: the rook mates on the back row. */
  mate: {
    id: "krk-mate-try",
    variant: "chess",
    fen: "4k3/1R6/4K3/8/8/8/8/8 w - - 0 1",
    solution: [cmv("b7b8")],
    san: "Rb8#",
  },
  /** One move mates; Rb7 stalemates. */
  rookStalemate: {
    id: "krk-not-stalemate",
    variant: "chess",
    fen: "k7/2K5/8/8/8/8/8/1R6 w - - 0 1",
    solution: [cmv("b1a1")],
    san: "Ra1#",
  },
  /** One move mates; six quiet moves stalemate. */
  queenStalemate: {
    id: "kq-not-stalemate",
    variant: "chess",
    fen: "k7/8/1K6/8/5Q2/8/8/8 w - - 0 1",
    solution: [cmv("f4f8")],
    san: "Qf8#",
  },
} satisfies Record<string, Puzzle & { san: string }>;

/**
 * 「和电脑接着下」: White to move, and how many moves the fastest mate takes
 * against the best defence (tablebase dtm 27 / 19 / 7 / 15 plies). Tests
 * check the positions are legal and not over.
 */
export const KRK_PRACTICE = [
  { id: "easy", figure: KRK_FIGURES.practiceEasy, mateIn: 4 },
  { id: "middle", figure: KRK_FIGURES.practiceMiddle, mateIn: 10 },
  { id: "full", figure: KRK_FIGURES.start, mateIn: 14 },
] as const;
export const KQK_PRACTICE = { figure: KRK_FIGURES.queenStart, mateIn: 8 };

/** Every diagram of the page. */
export const KRK_ALL_FIGURES: Figure[] = [
  ...Object.values(KRK_FIGURES),
  ...Object.values(KRK_PUZZLES).map((p) => ({
    id: p.id,
    variant: "chess" as const,
    fen: p.fen,
  })),
];

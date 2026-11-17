/**
 * 王后杀单王 / King and queen checkmate (/endgames/chess/king-and-queen,
 * fourth batch, project threads/50.md): the queen follows the king a
 * knight's jump away until it is on the edge, then stops; the king walks
 * over; mate. A replay of the whole method, pictures of the two mates and
 * the stalemates, three mate-in-one 「试一试」 (one answer each, several
 * moves that stalemate: tests) and positions to play on against the computer.
 *
 * Every "mate in N", "the longest is 10 moves" and "this move stalemates"
 * was checked in the Lichess tablebase (tablebase.lichess.ovh, dtm in
 * plies; record in threads/50-files/tablebase/). Words:
 * king-and-queen.content.ts (`king-and-queen-page`).
 */
import type { BoardMark } from "@/game/board-scene";
import { cmv, sq, sqs } from "../coords";
import type { Figure, Puzzle } from "../types";
import { KRK_FIGURES } from "./king-and-rook";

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

/**
 * The method from start to mate (White: the queen a knight's jump away
 * while the king is in the open, then the queen waits on the 7th rank and
 * the king walks over). Black plays a tablebase-best defence at every
 * move; White mates in 10 (the fastest is 8: tablebase dtm 15).
 */
export const KQK_LINE = {
  /** The start (the picture `kq-start` of /endgames/chess/king-and-rook). */
  figure: KRK_FIGURES.queenStart,
  uci: "d1d4 e6f7 d4d6 f7g7 d6e6 g7h8 e6d7 h8g8 e1d2 g8h8 d2c3 h8g8 c3d4 g8h8 d4e5 h8g8 e5f6 g8h8 d7g7",
  san: [
    "Qd4",
    "Kf7",
    "Qd6",
    "Kg7",
    "Qe6",
    "Kh8",
    "Qd7",
    "Kg8",
    "Kd2",
    "Kh8",
    "Kc3",
    "Kg8",
    "Kd4",
    "Kh8",
    "Ke5",
    "Kg8",
    "Kf6",
    "Kh8",
    "Qg7#",
  ],
  /** How many moves the line takes / the fastest mate from the start. */
  moves: 10,
  fastest: 8,
} as const;

export const kqkLineMoves = () => KQK_LINE.uci.split(" ").map(cmv);

/** The pictures, by name (the page places them by these names). */
export const KQK_FIGURES = {
  // After 1.Qd4: the queen a knight's jump from the king.
  knight: fig(
    "kq-knight",
    "8/8/4k3/8/3Q4/8/8/4K3 b - - 1 1",
    [ring("d4"), cross("d5 d6 d7 e5 f6"), dots("f5 e7 f7")],
    "d1d4"
  ),
  // After 2...Kg7 3.Qe6: the king is pushed towards the corner.
  push: fig(
    "kq-push",
    "8/6k1/4Q3/8/8/8/8/4K3 b - - 5 3",
    [ring("e6"), cross("f7 g8 f6 g6 h6"), dots("f8 h8 h7")],
    "d6e6"
  ),
  // After 4.Qd7: the queen shuts the king on the back row and waits.
  hold: fig(
    "kq-hold",
    "7k/3Q4/8/8/8/8/8/4K3 b - - 7 4",
    [ring("d7"), cross("g7 h7"), dots("g8"), arrow("e1", "f6")],
    "e6d7"
  ),
  // Two mates: the queen right next to the king, protected; and along the edge.
  mateNext: fig(
    "kq-mate-next",
    "7k/6Q1/5K2/8/8/8/8/8 b - - 0 1",
    [ring("g7 f6")],
    "d7g7"
  ),
  mateEdge: fig(
    "kq-mate-edge",
    "1Q2k3/8/4K3/8/8/8/8/8 b - - 0 1",
    [ring("b8 e6"), cross("d8 f8 d7 e7 f7")],
    "b4b8"
  ),
  // 4.Qf7?? (instead of Qd7) and an edge stalemate with the kings close.
  stalemateCorner: fig(
    "kq-stalemate-f7",
    "7k/5Q2/8/8/8/8/8/4K3 b - - 0 1",
    [ring("f7"), cross("g8 g7 h7")],
    "e6f7"
  ),
  stalemateEdge: fig("kq-stalemate-edge", "3k4/8/2QK4/8/8/8/8/8 b - - 0 1", [
    ring("c6"),
    cross("c8 e8 c7 d7 e7"),
  ]),
} satisfies Record<string, Figure>;

/** 「试一试」: White to move and mate in one (one answer each, tests). */
export const KQK_PUZZLES = {
  /** Mate in one with the queen next to the king; three king moves stalemate. */
  next: {
    id: "kq-try-next",
    variant: "chess",
    fen: "3k4/8/2K1Q3/8/8/8/8/8 w - - 0 1",
    solution: [cmv("e6d7")],
    san: "Qd7#",
  },
  /** Mate in one along the edge; seven moves stalemate. */
  edge: {
    id: "kq-try-edge",
    variant: "chess",
    fen: "k7/8/K7/8/8/8/7Q/8 w - - 0 1",
    solution: [cmv("h2h8")],
    san: "Qh8#",
  },
  /** In the corner, the queen next to the king; every king move and Qb6 stalemate. */
  corner: {
    id: "kq-try-corner",
    variant: "chess",
    fen: "k7/2Q5/2K5/8/8/8/8/8 w - - 0 1",
    solution: [cmv("c7b7")],
    san: "Qb7#",
  },
} satisfies Record<string, Puzzle & { san: string }>;

/** The moves of each puzzle that stalemate (tests: exactly these). */
export const KQK_STALEMATES: Record<keyof typeof KQK_PUZZLES, string[]> = {
  next: ["c6b6", "c6d6", "c6b7"],
  edge: ["h2b2", "h2g3", "h2f4", "h2e5", "h2d6", "h2c7", "a6b6"],
  corner: ["c6b5", "c6c5", "c6d5", "c6b6", "c6d6", "c6d7", "c7b6"],
};

/**
 * 「和电脑接着下」: White to move, the fastest mate against the best
 * defence (tablebase dtm 7 / 13 / 19 plies). The last is one of the
 * longest: no king and queen position needs more than 10 moves.
 */
export const KQK_PRACTICE = [
  {
    id: "easy",
    figure: fig("kq-practice-easy", "6k1/3Q4/8/8/8/2K5/8/8 w - - 0 1"),
    mateIn: 4,
  },
  {
    id: "middle",
    figure: fig("kq-practice-middle", "7k/8/4Q3/8/8/8/8/4K3 w - - 0 1"),
    mateIn: 7,
  },
  {
    id: "longest",
    figure: fig("kq-practice-longest", "8/8/8/5k2/8/8/1Q6/K7 w - - 0 1"),
    mateIn: 10,
  },
] as const;

/** The new pictures of the page (figures.ts; the replay's start is on the rook page). */
export const KQK_ALL_FIGURES: Figure[] = [
  ...Object.values(KQK_FIGURES),
  ...KQK_PRACTICE.map((p) => p.figure),
  ...Object.values(KQK_PUZZLES).map((p) => ({
    id: p.id,
    variant: "chess" as const,
    fen: p.fen,
  })),
];

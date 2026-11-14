/**
 * Chess tactics (/tactics/chess and /tactics/chess/fork, docs/内容页开发.md):
 * a picture of each idea and 「试一试」 puzzles.
 *
 * - Pictures: small positions made for the page (each one legal; what the
 *   words say about them — 「白方赢一个车」 — checked with Stockfish, see
 *   the project's threads/34-files/engine/).
 * - Puzzles: from the lichess.org open puzzle database (CC0, like 每日一题
 *   ★★): the position after the opponent's move, the move counters reset to
 *   「0 1」 so the answer reads 1. …. Every one passes the 每日一题 checks
 *   (content/puzzles/check.ts: one answer that wins a piece, or the only
 *   mate that fast; tests) and Stockfish agrees the answer is the best move
 *   by a wide margin (threads/34-files/engine/).
 *
 * Words: tactics-chess.content.ts, tactics-fork.content.ts.
 */
import type { BoardMark } from "@/game/board-scene";
import { cmv, sq, sqs } from "../coords";
import type { Figure } from "../types";

export interface TacticPuzzle {
  /** Its board's picture and anchor (`tactic-fork-try`). */
  id: string;
  /** The solver to move. */
  fen: string;
  /** The solver's moves and the answers between them. */
  solution: ReturnType<typeof cmv>[];
  /** Win a piece (每日一题 ★★) or checkmate. */
  goal: "material" | "mate";
  /** The answer in SAN with move numbers (tests: what the rules write). */
  answer: string;
  /** lichess.org/training/<ref>. */
  ref: string;
}

const moves = (uci: string) => uci.split(" ").map(cmv);

const arrow = (
  from: string,
  to: string,
  color: "orange" | "blue" | "red" | "green" = "orange"
): BoardMark => ({ kind: "arrow", from: sq(from), to: sq(to), color });
const ring = (
  at: string,
  color: "orange" | "blue" | "red" = "red"
): BoardMark => ({
  kind: "ring",
  at: sqs(at),
  color,
});
const cross = (at: string): BoardMark => ({ kind: "cross", at: sqs(at) });

/** The seven tactics of /tactics/chess, in the page's order. */
export const TACTIC_IDS = [
  "fork",
  "pin",
  "skewer",
  "discovered-attack",
  "double-check",
  "removing-the-defender",
  "trapped-piece",
] as const;
export type TacticId = (typeof TACTIC_IDS)[number];

/** The picture of each tactic (`tactic-<id>`). */
export const TACTIC_FIGURES: Record<TacticId, Figure> = {
  // The knight jumps to e7: check, and the rook on c8 is attacked too.
  fork: {
    id: "tactic-fork",
    variant: "chess",
    fen: "2r3k1/4Nppp/8/8/8/8/5PPP/6K1 b - - 0 1",
    lastMove: { from: sq("d5"), to: sq("e7") },
    marks: [arrow("e7", "g8"), arrow("e7", "c8"), ring("g8 c8")],
  },
  // The bishop pins the knight to the king: the knight may not move.
  pin: {
    id: "tactic-pin",
    variant: "chess",
    fen: "4k3/5ppp/2n5/1B6/8/8/5PPP/6K1 b - - 0 1",
    lastMove: { from: sq("f1"), to: sq("b5") },
    marks: [arrow("b5", "e8"), ring("c6", "blue")],
  },
  // The rook checks along the sixth rank; behind the king, the rook on a6.
  skewer: {
    id: "tactic-skewer",
    variant: "chess",
    fen: "8/8/r3k2R/8/8/8/5PPP/6K1 b - - 0 1",
    lastMove: { from: sq("h4"), to: sq("h6") },
    marks: [arrow("h6", "e6"), arrow("e6", "a6", "red"), ring("a6")],
  },
  // The knight leaves e4 with check, and the bishop now sees the queen.
  "discovered-attack": {
    id: "tactic-discovered-attack",
    variant: "chess",
    fen: "4k3/7q/3N4/8/8/3B4/5PPP/6K1 b - - 0 1",
    lastMove: { from: sq("e4"), to: sq("d6") },
    marks: [arrow("d6", "e8", "blue"), arrow("d3", "h7"), ring("h7")],
  },
  // Knight and rook both give check: only the king can move.
  "double-check": {
    id: "tactic-double-check",
    variant: "chess",
    fen: "4k3/5ppp/5N2/8/8/8/5PPP/4R1K1 b - - 0 1",
    lastMove: { from: sq("e4"), to: sq("f6") },
    marks: [arrow("f6", "e8"), arrow("e1", "e8"), ring("e8")],
  },
  // The knight guards the bishop; take the knight, then the bishop.
  "removing-the-defender": {
    id: "tactic-removing-the-defender",
    variant: "chess",
    fen: "6k1/pp3ppp/2n5/1B2b3/8/7P/5PP1/4R1K1 w - - 0 1",
    marks: [
      arrow("b5", "c6"),
      arrow("c6", "e5", "blue"),
      arrow("e1", "e5"),
      ring("e5"),
    ],
  },
  // The bishop took a pawn on a2 and b3 shut it in: no square to run to.
  "trapped-piece": {
    id: "tactic-trapped-piece",
    variant: "chess",
    fen: "6k1/5ppp/8/8/3P4/1P6/b1K2PPP/8 w - - 0 1",
    marks: [ring("a2"), cross("b1"), arrow("c2", "b2")],
  },
};

/** One puzzle for each tactic (lichess, CC0). */
export const TACTIC_PUZZLES: Record<TacticId, TacticPuzzle> = {
  fork: {
    id: "tactic-fork-try",
    fen: "8/8/2k5/3N1r2/2K2P2/8/8/8 w - - 0 1",
    solution: moves("d5e7 c6d7 e7f5"),
    goal: "material",
    answer: "1. Ne7+ Kd7 2. Nxf5",
    ref: "dYW4d",
  },
  pin: {
    id: "tactic-pin-try",
    fen: "8/8/8/3kq1P1/6K1/5R2/8/8 w - - 0 1",
    solution: moves("f3f5 d5e6 f5e5"),
    goal: "material",
    answer: "1. Rf5 Ke6 2. Rxe5+",
    ref: "s3svR",
  },
  skewer: {
    id: "tactic-skewer-try",
    fen: "3r4/8/8/8/3k4/7R/4K3/8 w - - 0 1",
    solution: moves("h3d3 d4e5 d3d8"),
    goal: "material",
    answer: "1. Rd3+ Ke5 2. Rxd8",
    ref: "v9bzX",
  },
  "discovered-attack": {
    id: "tactic-discovered-attack-try",
    fen: "8/8/4k3/3p4/r4P1R/5K2/8/8 w - - 0 1",
    solution: moves("f4f5 e6f5 h4a4"),
    goal: "material",
    answer: "1. f5+ Kxf5 2. Rxa4",
    ref: "8C61L",
  },
  "double-check": {
    id: "tactic-double-check-try",
    fen: "5r2/6p1/8/1R1N3k/4npp1/8/6K1/8 w - - 0 1",
    solution: moves("d5f4 h5h4 f4g6"),
    goal: "mate",
    answer: "1. Nxf4+ Kh4 2. Ng6#",
    ref: "L98KL",
  },
  "removing-the-defender": {
    id: "tactic-removing-the-defender-try",
    fen: "8/4kpp1/4p2p/3rb3/2N5/7P/5PP1/3R2K1 w - - 0 1",
    solution: moves("d1d5 e6d5 c4e5"),
    goal: "material",
    answer: "1. Rxd5 exd5 2. Nxe5",
    ref: "UV1C5",
  },
  "trapped-piece": {
    id: "tactic-trapped-piece-try",
    fen: "8/8/6pk/7p/1R6/5P1r/5K2/8 w - - 0 1",
    solution: moves("f2g2 h3f3 g2f3"),
    goal: "material",
    answer: "1. Kg2 Rxf3 2. Kxf3",
    ref: "XnyCS",
  },
};

/** /tactics/chess/fork: the four kinds of fork (`fork-<kind>`). */
export const FORK_KINDS = ["knight", "queen", "pawn", "royal"] as const;
export type ForkKind = (typeof FORK_KINDS)[number];

/** The knight fork is the picture of the tactics page's fork. */
export const FORK_FIGURES: Record<ForkKind, Figure> = {
  knight: TACTIC_FIGURES.fork,
  // The queen checks the king and attacks the rook in the corner.
  queen: {
    id: "fork-queen",
    variant: "chess",
    fen: "r5k1/6pp/8/3Q4/8/8/5PPP/6K1 b - - 0 1",
    lastMove: { from: sq("d1"), to: sq("d5") },
    marks: [arrow("d5", "g8"), arrow("d5", "a8"), ring("g8 a8")],
  },
  // The pawn steps forward and attacks the knight and the bishop.
  pawn: {
    id: "fork-pawn",
    variant: "chess",
    fen: "6k1/ppp2ppp/3b1n2/4P3/3P4/8/5PPP/1NB3K1 b - - 0 1",
    lastMove: { from: sq("e4"), to: sq("e5") },
    marks: [arrow("e5", "d6"), arrow("e5", "f6"), ring("d6 f6")],
  },
  // Royal fork: the knight checks the king and attacks the queen.
  royal: {
    id: "fork-royal",
    variant: "chess",
    fen: "3q3k/5Npp/8/8/8/8/5PPP/6K1 b - - 0 1",
    lastMove: { from: sq("e5"), to: sq("f7") },
    marks: [arrow("f7", "h8"), arrow("f7", "d8"), ring("h8 d8")],
  },
};

/** /tactics/chess/fork: five puzzles (lichess, CC0). */
export const FORK_PUZZLES: TacticPuzzle[] = [
  {
    id: "fork-try-knight",
    fen: "8/8/8/8/5k2/8/1r3NP1/6K1 w - - 0 1",
    solution: moves("f2d3 f4g4 d3b2"),
    goal: "material",
    answer: "1. Nd3+ Kg4 2. Nxb2",
    ref: "ZGeSL",
  },
  {
    id: "fork-try-queen",
    fen: "3k4/4r3/5r2/8/Q7/8/5PK1/8 w - - 0 1",
    solution: moves("a4d4 d8e8 d4f6"),
    goal: "material",
    answer: "1. Qd4+ Ke8 2. Qxf6",
    ref: "71tAl",
  },
  {
    id: "fork-try-pawn",
    fen: "8/8/4r1k1/2R4p/5P2/5K2/8/8 w - - 0 1",
    solution: moves("f4f5 g6f6 f5e6"),
    goal: "material",
    answer: "1. f5+ Kf6 2. fxe6",
    ref: "LPDrs",
  },
  {
    id: "fork-try-royal",
    fen: "8/8/8/1P6/K1N1k3/8/8/1q6 w - - 0 1",
    solution: moves("c4d2 e4d4 d2b1"),
    goal: "material",
    answer: "1. Nd2+ Kd4 2. Nxb1",
    ref: "OZxem",
  },
  {
    id: "fork-try-bishop",
    fen: "8/8/2B1k3/8/3PK3/1r6/8/8 w - - 0 1",
    solution: moves("c6d5 e6d7 d5b3"),
    goal: "material",
    answer: "1. Bd5+ Kd7 2. Bxb3",
    ref: "ecqL7",
  },
];

/** Every picture of the two tactics pages (figures.ts). */
export const TACTICS_FIGURES: Figure[] = [
  ...Object.values(TACTIC_FIGURES),
  ...FORK_KINDS.filter((k) => k !== "knight").map((k) => FORK_FIGURES[k]),
  ...[...Object.values(TACTIC_PUZZLES), ...FORK_PUZZLES].map((p): Figure => ({
    id: p.id,
    variant: "chess",
    fen: p.fen,
  })),
];

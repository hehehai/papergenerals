/**
 * /chess-strategy-for-beginners 国际象棋怎么赢——新手策略 (第五批, project
 * threads/62.md): ten habits, each with a diagram or a 「试一试」 board.
 * Data only — the words are in chess-strategy.content.ts, the page is
 * chess-strategy-page.tsx.
 *
 * - Diagrams: small positions made for the page (legal; the dots of the
 *   two knight pictures are the knight's moves — tests). What the words say
 *   about them (「黑方白赚一个马」「兑后以后白方照样赢」) was checked with
 *   Stockfish (project threads/62-files/engine.md).
 * - 「试一试」: the free rook and the family fork are from the lichess.org
 *   open puzzle database (CC0), the position after the opponent's move
 *   (move counters reset to 「0 1」); both pass the 每日一题 checks
 *   (content/puzzles/check.ts). The queen-and-bishop mate is made for the
 *   page (one mate only — tests). The back-rank defence sorts every legal
 *   move into groups (like Scholar's Mate): which moves hold was decided
 *   by Stockfish, not by our engine.
 */
import type { Move } from "@papergenerals/game";
import type { BoardMark } from "@/game/board-scene";
import type { DefendGroupData } from "./checkmates/scholars-mate";
import { cmv, cpos, sq, sqs } from "./coords";
import type { Figure } from "./types";

export const STRATEGY_PATH = "/chess-strategy-for-beginners";

const arrow = (
  from: string,
  to: string,
  color: "orange" | "blue" | "red" | "green" = "orange"
): BoardMark => ({ kind: "arrow", from: sq(from), to: sq(to), color });
const ring = (
  at: string,
  color: "orange" | "blue" | "red" | "green" = "red"
): BoardMark => ({ kind: "ring", at: sqs(at), color });
const dots = (at: string): BoardMark => ({
  kind: "dots",
  at: sqs(at),
  color: "green",
});

/** A 「试一试」 that wins a piece or mates (the 每日一题 checks apply). */
export interface StrategyTry {
  id: string;
  /** The solver to move. */
  fen: string;
  /** The solver's moves and the answers between them. */
  solution: Move[];
  goal: "material" | "mate";
  /** The answer with move numbers (tests: what the rules write). */
  answer: string;
  /** The opponent's move just played (the picture's pencil trail). */
  lastMove?: Move;
  /** lichess.org/training/<ref> (puzzles from the lichess database). */
  ref?: string;
}

/** A 「试一试」防守: every legal move of the reader in one group (tests). */
export interface StrategyDefend {
  id: string;
  fen: string;
  lastMove?: Move;
  /** Stockfish's choice: 「看答案」 plays it. */
  best: string;
  bestSan: string;
  /** Its words: `groups.<key>` in the dictionary. */
  groups: DefendGroupData[];
}

export const STRATEGY_FIGURES: Figure[] = [
  {
    // Black to move: the e4 knight is attacked by the b7 bishop and
    // nothing guards it.
    id: "strategy-hanging",
    variant: "chess",
    fen: cpos(
      "b",
      "Kg1 Ne4 Pa2 Pb2 Pc2 Pf2 Pg2 Ph2",
      "kg8 bb7 pa7 pb6 pc7 pf7 pg7 ph7"
    ),
    marks: [arrow("b7", "e4", "red"), ring("e4")],
  },
  {
    // Black to move: the knight is guarded by d3, but a pawn attacks it.
    id: "strategy-pawn-attack",
    variant: "chess",
    fen: cpos(
      "b",
      "Kg1 Ne4 Pa2 Pb2 Pd3 Pf2 Pg2 Ph2",
      "kg8 bc8 pa7 pb7 pd5 pf7 pg7 ph7"
    ),
    marks: [arrow("d5", "e4", "red"), arrow("d3", "e4", "blue"), ring("e4")],
  },
  {
    // A knight in the centre reaches eight squares…
    id: "strategy-knight-center",
    variant: "chess",
    fen: cpos("w", "Kg1 Nd4", "kg8"),
    marks: [dots("b3 b5 c2 c6 e2 e6 f3 f5"), ring("d4", "green")],
  },
  {
    // …one on the edge only four.
    id: "strategy-knight-rim",
    variant: "chess",
    fen: cpos("w", "Kg1 Na4", "kg8"),
    marks: [dots("b2 b6 c3 c5"), ring("a4", "orange")],
  },
  {
    // White is a knight up: trading queens (Qxd8 Rxd8) keeps the win.
    id: "strategy-trade",
    variant: "chess",
    fen: cpos(
      "w",
      "Kg1 Qd1 Rf1 Nf3 Pa2 Pb2 Pc2 Pf2 Pg2 Ph2",
      "kg8 qd8 rf8 pa7 pb7 pc7 pf7 pg7 ph7"
    ),
    marks: [arrow("d1", "d8"), ring("f3", "green")],
  },
];

export const STRATEGY_TRIES: StrategyTry[] = [
  {
    // lichess puzzle Gil0W: 5...Nc6 attacks the queen, and the h8 rook
    // has been hanging on the long diagonal since …g6.
    id: "strategy-try-free",
    fen: "r1bqkbnr/pp1p1p1p/2n1p1p1/8/2BQP3/5N2/PPP2PPP/RNB1K2R w KQkq - 0 1",
    solution: [cmv("d4h8")],
    goal: "material",
    answer: "1. Qxh8",
    lastMove: cmv("b8c6"),
    ref: "Gil0W",
  },
  {
    // Made for the page: Qg7# with the b2 bishop behind the queen (the
    // only mate: h8 is covered by the f7 knight).
    id: "strategy-try-team",
    fen: cpos("w", "Kg1 Qd4 Bb2 Pa2 Pf2 Pg2 Ph2", "kg8 ra8 nf7 pa7 pg6 ph7"),
    solution: [cmv("d4g7")],
    goal: "mate",
    answer: "1. Qg7#",
  },
  {
    // lichess puzzle bW54g: 14...Qa8 walks into a knight check.
    id: "strategy-try-fork",
    fen: "q3k2r/1bp2p1p/2n1pp2/1Nbp4/Q7/4PN2/3P1PPP/4KB1R w Kk - 0 1",
    solution: [cmv("b5c7"), cmv("e8e7"), cmv("c7a8")],
    goal: "material",
    answer: "1. Nxc7+ Ke7 2. Nxa8",
    lastMove: cmv("d8a8"),
    ref: "bW54g",
  },
];

/** Filled in from Stockfish's verdict on every legal move (engine.md). */
export const STRATEGY_DEFEND: StrategyDefend = {
  // Black's rook has just come to e8: …Re1 would be a back-rank mate.
  id: "strategy-try-threat",
  fen: "4r1k1/pR3ppp/8/8/8/8/P4PPP/6K1 w - - 0 1",
  lastMove: cmv("f8e8"),
  best: "h2h3",
  bestSan: "1. h3",
  groups: [],
};

/** What each section shows after its paragraphs (before its `after`). */
export type StrategyBlock =
  | { kind: "tips" }
  | { kind: "checklist" }
  | { kind: "figures"; ids: string[] }
  | { kind: "try"; id: string }
  | { kind: "defend" };

export const STRATEGY_BLOCKS: Record<string, StrategyBlock[]> = {
  tips: [{ kind: "tips" }],
  think: [{ kind: "checklist" }, { kind: "defend" }],
  safe: [
    { kind: "figures", ids: ["strategy-hanging", "strategy-pawn-attack"] },
  ],
  free: [{ kind: "try", id: "strategy-try-free" }],
  start: [
    {
      kind: "figures",
      ids: ["strategy-knight-center", "strategy-knight-rim"],
    },
  ],
  team: [{ kind: "try", id: "strategy-try-team" }],
  tactics: [{ kind: "try", id: "strategy-try-fork" }],
  ahead: [{ kind: "figures", ids: ["strategy-trade"] }],
};

/**
 * Every diagram of the page: its pictures, then each board's stand-in
 * (a 「试一试」 starts from the picture of its position, with the
 * opponent's last move as the pencil trail).
 */
export const STRATEGY_ALL_FIGURES: Figure[] = [
  ...STRATEGY_FIGURES,
  ...[...STRATEGY_TRIES, STRATEGY_DEFEND].map((t) => ({
    id: t.id,
    variant: "chess" as const,
    fen: t.fen,
    ...(t.lastMove && { lastMove: t.lastMove }),
  })),
];

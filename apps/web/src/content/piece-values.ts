/**
 * /chess-piece-values 棋子价值: the usual point values of both games, the
 * diagrams of the 「这样换划不划算」 questions and their two 「试一试」
 * boards. Logic only — the words are in piece-values.content.ts.
 *
 * The values are the customary rules of thumb (sources on the page), not
 * an engine's opinion. Every verdict on a position here was checked with
 * Stockfish / Pikafish (records in project threads/35-files/engine.md);
 * the tests check each position, each written SAN and each puzzle.
 */
import type { BoardMark } from "@/game/board-scene";
import { cmv, cpos, pt, pts, sq, sqs, xmv, xpos } from "./coords";
import type { Move } from "@papergenerals/game";
import type { Figure, Puzzle } from "./types";

/** The usual chess values (pawn = 1; the king has none: it is never traded). */
export const CHESS_VALUES = [
  { type: "P", points: 1 },
  { type: "N", points: 3 },
  { type: "B", points: 3 },
  { type: "R", points: 5 },
  { type: "Q", points: 9 },
  { type: "K", points: null },
] as const;

/**
 * The usual xiangqi values (soldier = 1, 2 after the river; some books
 * give the cannon 4.5 — the page says so).
 */
export const XIANGQI_VALUES = [
  { type: "P", points: "1 → 2" },
  { type: "A", points: "2" },
  { type: "B", points: "2" },
  { type: "N", points: "4" },
  { type: "C", points: "4" },
  { type: "R", points: "9" },
  { type: "K", points: null },
] as const;

/**
 * A 「划不划算」 question: the trade the page asks about (`move`, written
 * `answer` in SAN for chess — tests compare it with the rules), and what
 * the page says about it.
 */
export interface TradeQuestion {
  /** Anchor and diagram id. */
  id: string;
  variant: "chess" | "xiangqi";
  fen: string;
  move: Move;
  /** Chess only: the move in SAN (xiangqi notation is written by the rules). */
  san?: string;
  verdict: "bad" | "even";
  marks: BoardMark[];
}

export const TRADE_QUESTIONS: TradeQuestion[] = [
  {
    // Rxd5? exd5: a rook (5) for a knight (3). Stockfish: White +6.4
    // before (c2–c4 best), about −3.6 after Rxd5 exd5.
    id: "values-rook-for-knight",
    variant: "chess",
    fen: cpos(
      "w",
      "Kg1 Rd1 Pa2 Pb2 Pc2 Pf2 Pg2 Ph2",
      "kg8 nd5 pe6 pa7 pb7 pc7 pf7 pg7 ph7"
    ),
    move: cmv("d1d5"),
    san: "Rxd5",
    verdict: "bad",
    marks: [
      { kind: "arrow", from: sq("d1"), to: sq("d5"), color: "orange" },
      { kind: "ring", at: sqs("e6"), color: "red" },
    ],
  },
  {
    // The Exchange Ruy Lopez: 1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Bxc6 — a
    // bishop for a knight. Stockfish: Ba4 +0.25, Bxc6 +0.16 (both level).
    id: "values-bishop-for-knight",
    variant: "chess",
    fen: "r1bqkbnr/1ppp1ppp/p1n5/1B2p3/4P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 0 4",
    move: cmv("b5c6"),
    san: "Bxc6",
    verdict: "even",
    marks: [
      { kind: "arrow", from: sq("b5"), to: sq("c6"), color: "orange" },
      { kind: "ring", at: sqs("b7 d7"), color: "red" },
    ],
  },
  {
    // 车吃马？ The horse on a7 is guarded by the chariot on a9: a chariot
    // (9) for a horse (4). Pikafish: see threads/35-files/engine.md.
    id: "values-chariot-for-horse",
    variant: "xiangqi",
    fen: xpos(
      "w",
      "Ke0 Ad0 Af0 Bc0 Bg0 Ra4 Ch2 Pc3 Pe3 Pg3",
      "ke9 ad9 af9 bc9 bg9 ra9 na7 pc6 pe6 pg6"
    ),
    move: xmv("a4a7"),
    verdict: "bad",
    marks: [
      { kind: "arrow", from: pt("a4"), to: pt("a7"), color: "orange" },
      { kind: "ring", at: pts("a9"), color: "red" },
    ],
  },
];

/**
 * 「试一试」: win a piece (a free one — the other capture is guarded).
 * Checked like the 每日一题 ★★ puzzles (content/puzzles/check.ts): the
 * answer wins at least 3 points and no other move wins anything.
 */
export const TRADE_PUZZLES: (Puzzle & { san?: string })[] = [
  {
    // Bxa6 (free knight) — not Bxf7+? Kxf7 (a bishop for a pawn).
    id: "values-free-knight",
    variant: "chess",
    // (the d7 pawn keeps Bb5 from being check: no other move wins anything)
    fen: cpos(
      "w",
      "Kg1 Bc4 Pa2 Pb2 Pc2 Pf2 Pg2 Ph2",
      "ke8 na6 pa7 pc7 pd7 pf7 pg7 ph7"
    ),
    solution: [cmv("c4a6")],
    san: "Bxa6",
  },
  {
    // 车吃旁边没人保护的马 c4 — not 车吃 b7 的炮 (the horse on d8 guards
    // it). The soldier on a4 and the horse itself box the chariot in on its
    // row, so no other move wins anything.
    id: "values-free-horse",
    variant: "xiangqi",
    fen: xpos(
      "w",
      "Ke0 Ad0 Af0 Bc0 Bg0 Rb4 Pa4 Pe3 Pi3",
      "ke9 ad9 af9 bc9 bg9 nd8 cb7 nc4 pa6 pg6 pi6"
    ),
    solution: [xmv("b4c4")],
  },
];

export const PIECE_VALUE_FIGURES: Figure[] = [
  ...TRADE_QUESTIONS.map((q): Figure => ({
    id: q.id,
    variant: q.variant,
    fen: q.fen,
    marks: q.marks,
  })),
  ...TRADE_PUZZLES.map((p): Figure => ({
    id: p.id,
    variant: p.variant,
    fen: p.fen,
  })),
];

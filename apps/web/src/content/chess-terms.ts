/**
 * /chess-terms 国际象棋术语中英对照: the diagrams of the glossary (a few
 * new ones; the rest are the rules page's) and which term shows which.
 * Logic only — the terms themselves (English word, Chinese name, the
 * explanation) are in chess-terms.content.ts, in A–Z order.
 *
 * Each position is legal (tests); the verdict of the zugzwang diagram
 * (Black to move loses, White to move only draws) was checked with
 * Stockfish (threads/35-files/engine.md).
 */
import { cpos, sq, sqs } from "./coords";
import type { Figure } from "./types";

export const CHESS_TERM_FIGURES: Figure[] = [
  {
    // The knight on c7 checks the king and attacks the rook: a fork.
    id: "term-fork",
    variant: "chess",
    fen: cpos("b", "Kg1 Nc7 Pf2 Pg2 Ph2", "ke8 ra8 pf7 pg7 ph7"),
    lastMove: { from: sq("b5"), to: sq("c7") },
    marks: [
      { kind: "arrow", from: sq("c7"), to: sq("e8"), color: "red" },
      { kind: "arrow", from: sq("c7"), to: sq("a8"), color: "red" },
    ],
  },
  {
    // The bishop on b5 pins the knight on c6 to the king on e8.
    id: "term-pin",
    variant: "chess",
    fen: cpos(
      "b",
      "Kg1 Bb5 Pa2 Pb2 Pc2 Pe4 Pf2 Pg2 Ph2",
      "ke8 nc6 pa7 pb7 pe5 pf7 pg7 ph7"
    ),
    marks: [
      { kind: "arrow", from: sq("b5"), to: sq("e8"), color: "red" },
      { kind: "ring", at: sqs("c6"), color: "blue" },
    ],
  },
  {
    // Bb3+ checks the king on d5; when it steps away, Bxg8 takes the queen.
    id: "term-skewer",
    variant: "chess",
    fen: cpos("b", "Kg1 Bb3 Pf2 Pg2 Ph2", "kd5 qg8 pa7 pb7 pc7"),
    lastMove: { from: sq("d1"), to: sq("b3") },
    marks: [
      { kind: "arrow", from: sq("b3"), to: sq("g8"), color: "red" },
      { kind: "ring", at: sqs("d5 g8"), color: "orange" },
    ],
  },
  {
    // 1.g3 d5 2.Bg2: the bishop on g2 looks down the long diagonal.
    id: "term-fianchetto",
    variant: "chess",
    fen: "rnbqkbnr/ppp1pppp/8/3p4/8/6P1/PPPPPPBP/RNBQK1NR b KQkq - 1 2",
    lastMove: { from: sq("f1"), to: sq("g2") },
    marks: [
      { kind: "ring", at: sqs("g2"), color: "orange" },
      { kind: "arrow", from: sq("g2"), to: sq("d5"), color: "blue" },
    ],
  },
  {
    // Bxb7+: the bishop takes the queen and uncovers the rook's check.
    id: "term-discovered-attack",
    variant: "chess",
    fen: cpos("w", "Kg1 Re1 Be4 Pf2 Pg2 Ph2", "ke8 qb7 pa7 pf7 pg7 ph7"),
    marks: [
      { kind: "arrow", from: sq("e4"), to: sq("b7"), color: "orange" },
      { kind: "arrow", from: sq("e1"), to: sq("e8"), color: "red" },
    ],
  },
  {
    // Black to move must play Kb7, then Kd7 and c8=Q: zugzwang. (White to
    // move could only stalemate with Kc6 or let the pawn go: a draw.)
    id: "term-zugzwang",
    variant: "chess",
    fen: cpos("b", "Kd6 Pc7", "kc8"),
    marks: [
      { kind: "dots", at: sqs("b7"), color: "orange" },
      { kind: "cross", at: sqs("b8 d8 d7") },
    ],
  },
  {
    // Nf7#: the king is boxed in by its own pieces.
    id: "term-smothered-mate",
    variant: "chess",
    fen: cpos("b", "Kg1 Nf7", "kh8 rg8 pg7 ph7"),
    lastMove: { from: sq("e5"), to: sq("f7") },
    marks: [
      { kind: "ring", at: sqs("f7"), color: "red" },
      { kind: "ring", at: sqs("g8 g7 h7"), color: "blue" },
    ],
  },
];

/** Which glossary entries show a diagram (term id → diagram id). */
export const TERM_FIGURES: Record<string, string> = {
  "back-rank-mate": "chess-checkmate",
  castling: "chess-castling",
  "discovered-attack": "term-discovered-attack",
  "en-passant": "chess-en-passant",
  fianchetto: "term-fianchetto",
  fork: "term-fork",
  pin: "term-pin",
  promotion: "chess-promotion",
  skewer: "term-skewer",
  "smothered-mate": "term-smothered-mate",
  stalemate: "chess-stalemate",
  zugzwang: "term-zugzwang",
};

/**
 * /rules/chess/stalemate 逼和 (规则小题, threads/49.md): checkmate and
 * stalemate side by side (one square apart), three 「是将死还是逼和？」
 * pictures, 「哪一步会逼和？」, the two traps (queen too close is the
 * puzzle; king and pawn, blocked pawns are pictures), a 「试一试」 that
 * must mate without stalemating (six moves stalemate, even king moves),
 * and the losing side's rescue: a queen sacrifice that forces stalemate.
 * Verdicts are checked by the tests; 「黑方本来要输」「别的将军也能和」 by
 * Stockfish (threads/49-files/engine-checks.md). Words: stalemate.content.ts.
 */
import type { BoardMark } from "@/game/board-scene";
import { cmv, sqs } from "../coords";
import type { TopicPage } from "./topics";

const ring = (at: string, color: "orange" | "blue" = "orange"): BoardMark => ({
  kind: "ring",
  at: sqs(at),
  color,
});
const cross = (at: string): BoardMark => ({ kind: "cross", at: sqs(at) });

export const STALEMATE: TopicPage = {
  path: "/rules/chess/stalemate",
  figures: [
    {
      id: "stalemate-pair-mate",
      variant: "chess",
      fen: "k7/1Q6/1K6/8/8/8/8/8 b - - 0 1",
      marks: [ring("b7 b6"), cross("a7 b8")],
    },
    {
      id: "stalemate-pair-stalemate",
      variant: "chess",
      fen: "k7/2Q5/1K6/8/8/8/8/8 b - - 0 1",
      marks: [ring("c7 b6"), cross("a7 b7 b8")],
    },
    // 是将死、逼和，还是都不是？ (Black to move)
    {
      id: "stalemate-quiz-a",
      variant: "chess",
      fen: "8/8/8/8/8/1Q6/2K5/k7 b - - 0 1",
    },
    {
      id: "stalemate-quiz-b",
      variant: "chess",
      fen: "7k/8/6K1/8/8/8/8/Q7 b - - 0 1",
    },
    {
      id: "stalemate-quiz-c",
      variant: "chess",
      fen: "7k/7Q/6K1/8/8/8/8/8 b - - 0 1",
    },
    // 哪一步会逼和？ (White to move)
    {
      id: "stalemate-which-move",
      variant: "chess",
      fen: "k7/8/K7/8/8/8/7Q/8 w - - 0 1",
    },
    // Traps: king and pawn; pawns that can't move.
    {
      id: "stalemate-pawn-trap",
      variant: "chess",
      fen: "4k3/4P3/4K3/8/8/8/8/8 b - - 0 1",
      marks: [ring("e7 e6"), cross("d8 f8 d7 f7")],
    },
    {
      id: "stalemate-blocked-pawns",
      variant: "chess",
      fen: "7k/5K1p/7P/p7/P7/8/8/8 b - - 0 1",
      marks: [ring("h7 a5", "blue"), cross("g8 g7")],
    },
    {
      id: "stalemate-rescue-after",
      variant: "chess",
      fen: "7k/5Q2/8/6K1/8/8/8/8 b - - 0 1",
      lastMove: cmv("g6g5"),
      marks: [cross("g8 g7 h7")],
    },
  ],
  tries: [
    {
      // Qg7# (the f6 pawn guards g7); Qg6, Kg6, Kh6, Kg5, Kg4, Kh4 stalemate.
      id: "stalemate-try-mate",
      fen: "7k/5Q2/5P2/7K/8/8/8/8 w - - 0 1",
      solution: [cmv("f7g7")],
      san: "Qg7#",
      goal: "mate",
    },
    {
      // Black's king can't move and Qg7# / Qf8# are coming. Qg5+ forces
      // Kxg5, stalemate.
      id: "stalemate-try-rescue",
      fen: "7k/5Q2/6K1/q7/8/8/8/8 b - - 0 1",
      solution: [cmv("a5g5")],
      san: "Qg5+",
      goal: "move",
    },
  ],
  replays: [],
  quiz: [
    { id: "stalemate-quiz-a", verdict: "stalemate" },
    { id: "stalemate-quiz-b", verdict: "neither" },
    { id: "stalemate-quiz-c", verdict: "checkmate" },
    {
      id: "stalemate-which-move",
      moves: [
        { uci: "h2c7", san: "Qc7", verdict: "stalemate" },
        { uci: "h2h8", san: "Qh8#", verdict: "checkmate" },
        { uci: "h2d2", san: "Qd2", verdict: "neither" },
      ],
    },
  ],
  blocks: {
    difference: [
      {
        kind: "figures",
        ids: ["stalemate-pair-mate", "stalemate-pair-stalemate"],
      },
    ],
    quiz: [
      {
        kind: "quiz",
        ids: ["stalemate-quiz-a", "stalemate-quiz-b", "stalemate-quiz-c"],
      },
      { kind: "quiz", ids: ["stalemate-which-move"] },
    ],
    traps: [
      {
        kind: "figures",
        ids: ["stalemate-pawn-trap", "stalemate-blocked-pawns"],
      },
    ],
    practice: [{ kind: "try", id: "stalemate-try-mate" }],
    rescue: [
      { kind: "try", id: "stalemate-try-rescue" },
      { kind: "figures", ids: ["stalemate-rescue-after"] },
    ],
  },
};

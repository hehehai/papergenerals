/**
 * /rules/chess/en-passant 吃过路兵 (规则小题, threads/49.md): the capture in
 * two pictures (and Black's), three 「可以吃吗？」 pictures, and three
 * 「试一试」: White in the French Defence (1.e4 e6 2.e5 d5), Black after
 * 1.Nf3 d5 2.d3 d4 3.e4, and an en passant capture that checkmates (the
 * only mate; Qxb5 would stalemate — tests). Words: en-passant.content.ts.
 */
import type { BoardMark } from "@/game/board-scene";
import { cmv, cpos, sq, sqs } from "../coords";
import type { TopicPage } from "./topics";

const arrow = (
  from: string,
  to: string,
  color: "orange" | "blue" | "red" = "orange"
): BoardMark => ({ kind: "arrow", from: sq(from), to: sq(to), color });
const ring = (at: string, color: "orange" | "blue" = "orange"): BoardMark => ({
  kind: "ring",
  at: sqs(at),
  color,
});
const cross = (at: string): BoardMark => ({ kind: "cross", at: sqs(at) });
const dots = (at: string): BoardMark => ({ kind: "dots", at: sqs(at) });

const W = "Kg1 Pf2 Pg2 Ph2";
const B = "kg8 pf7 pg7 ph7";

export const EN_PASSANT: TopicPage = {
  path: "/rules/chess/en-passant",
  figures: [
    {
      id: "en-passant-before",
      variant: "chess",
      fen: cpos("b", `${W} Pe5`, `${B} pd7`),
      marks: [ring("e5", "blue"), arrow("d7", "d5"), dots("d6")],
    },
    {
      id: "en-passant-capture",
      variant: "chess",
      fen: cpos("w", `${W} Pe5`, `${B} pd5`, "-", "d6"),
      lastMove: cmv("d7d5"),
      marks: [arrow("e5", "d6"), cross("d5")],
    },
    {
      id: "en-passant-black",
      variant: "chess",
      fen: cpos("b", `${W} Pc4`, `${B} pd4`, "-", "c3"),
      lastMove: cmv("c2c4"),
      marks: [arrow("d4", "c3"), cross("c4")],
    },
    // 可以吃吗？ (quiz below)
    {
      id: "en-passant-quiz-one-step",
      variant: "chess",
      fen: cpos("w", `${W} Pe5`, `${B} pd5`),
      lastMove: cmv("d6d5"),
    },
    {
      id: "en-passant-quiz-two-step",
      variant: "chess",
      fen: cpos("w", `${W} Pe5`, "kg8 pf5 pg7 ph7", "-", "f6"),
      lastMove: cmv("f7f5"),
    },
    {
      id: "en-passant-quiz-late",
      variant: "chess",
      fen: cpos("w", `${W} Pe5`, `${B} pd5 nc6`),
      lastMove: cmv("b8c6"),
    },
  ],
  tries: [
    {
      // 1.e4 e6 2.e5 d5
      id: "en-passant-try-white",
      fen: "rnbqkbnr/ppp2ppp/4p3/3pP3/8/8/PPPP1PPP/RNBQKBNR w KQkq d6 0 3",
      solution: [cmv("e5d6")],
      san: "3.exd6 e.p.",
      goal: "move",
      lastMove: cmv("d7d5"),
    },
    {
      // 1.Nf3 d5 2.d3 d4 3.e4
      id: "en-passant-try-black",
      fen: "rnbqkbnr/ppp1pppp/8/8/3pP3/3P1N2/PPP2PPP/RNBQKB1R b KQkq e3 0 3",
      solution: [cmv("d4e3")],
      san: "3...dxe3 e.p.",
      goal: "move",
      lastMove: cmv("e2e4"),
    },
    {
      // Black has just played b7-b5: the capture checks with the pawn and
      // opens the queen's diagonal to a6 at the same time.
      id: "en-passant-try-mate",
      fen: "7R/k1K5/8/Pp6/8/8/8/5Q2 w - b6 0 1",
      solution: [cmv("a5b6")],
      san: "axb6# e.p.",
      goal: "mate",
      lastMove: cmv("b7b5"),
    },
  ],
  replays: [],
  quiz: [
    { id: "en-passant-quiz-one-step", legal: [{ uci: "e5d6", ok: false }] },
    { id: "en-passant-quiz-two-step", legal: [{ uci: "e5f6", ok: true }] },
    { id: "en-passant-quiz-late", legal: [{ uci: "e5d6", ok: false }] },
  ],
  blocks: {
    what: [
      { kind: "figures", ids: ["en-passant-before", "en-passant-capture"] },
    ],
    black: [{ kind: "figures", ids: ["en-passant-black"] }],
    when: [
      {
        kind: "quiz",
        ids: [
          "en-passant-quiz-one-step",
          "en-passant-quiz-two-step",
          "en-passant-quiz-late",
        ],
      },
    ],
    practice: [
      { kind: "try", id: "en-passant-try-white" },
      { kind: "try", id: "en-passant-try-black" },
    ],
    mate: [{ kind: "try", id: "en-passant-try-mate" }],
  },
};

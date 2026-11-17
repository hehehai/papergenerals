/**
 * /rules/chess/castling 王车易位 (规则小题, threads/49.md): the two
 * castlings, the four pictures of 「不能易位」 (each shows the reason the
 * test finds with our rules), and two 「试一试」: long castling while the
 * rook and b1 are attacked (the myth), and Black castling short in a real
 * opening (1.e4 e5 2.Nf3 Nf6 3.Bc4 Bc5 4.O-O). Words: castling.content.ts.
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

export const CASTLING: TopicPage = {
  path: "/rules/chess/castling",
  figures: [
    // After castling: the king's two steps as the pencil trail, the rook's
    // jump as an arrow (before castling the two would lie on one line).
    {
      id: "castling-kingside",
      variant: "chess",
      fen: cpos(
        "b",
        "Kg1 Ra1 Rf1 Pa2 Pb2 Pc2 Pf2 Pg2 Ph2",
        "ke8 pa7 pb7 pf7 pg7 ph7",
        "-"
      ),
      lastMove: cmv("e1g1"),
      marks: [ring("g1"), arrow("h1", "f1", "blue")],
    },
    {
      id: "castling-queenside",
      variant: "chess",
      fen: cpos(
        "b",
        "Kc1 Rd1 Rh1 Pa2 Pb2 Pc2 Pf2 Pg2 Ph2",
        "ke8 pa7 pb7 pf7 pg7 ph7",
        "-"
      ),
      lastMove: cmv("e1c1"),
      marks: [ring("c1"), arrow("a1", "d1", "blue")],
    },
    // 不能易位: one picture per reason (tests: whyIllegalChess says it).
    {
      id: "castling-blocked",
      variant: "chess",
      fen: cpos("w", "Ke1 Rh1 Bf1 Pf2 Pg2 Ph2", "kg8 pf7 pg7 ph7", "K"),
      marks: [ring("f1", "blue"), arrow("e1", "g1", "red")],
    },
    {
      id: "castling-in-check",
      variant: "chess",
      fen: cpos("w", "Ke1 Rh1 Pf2 Pg2 Ph2", "kg8 re8 pf7 pg7 ph7", "K"),
      marks: [ring("e8"), arrow("e8", "e1", "red")],
    },
    {
      id: "castling-through-check",
      variant: "chess",
      fen: cpos("w", "Ke1 Rh1 Pf2 Pg2 Ph2", "kg8 bc4 pf7 pg7 ph7", "K"),
      marks: [ring("c4"), arrow("c4", "f1", "red"), cross("f1")],
    },
    {
      id: "castling-into-check",
      variant: "chess",
      fen: cpos("w", "Ke1 Rh1 Pf2 Ph2", "kh8 rg7 pf7 ph7", "K"),
      marks: [ring("g7"), arrow("g7", "g1", "red"), cross("g1")],
    },
  ],
  tries: [
    {
      // a1 attacked by the f6 bishop, b1 by the b8 rook, f1 by the c4 bishop.
      id: "castling-try-long",
      fen: "1r4k1/p4ppp/5b2/8/2b5/8/P1P2PPP/R3K2R w KQ - 0 1",
      solution: [cmv("e1c1")],
      san: "O-O-O",
      goal: "move",
    },
    {
      // 1.e4 e5 2.Nf3 Nf6 3.Bc4 Bc5 4.O-O: Black castles too.
      id: "castling-try-black",
      fen: "rnbqk2r/pppp1ppp/5n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQ1RK1 b kq - 5 4",
      solution: [cmv("e8g8")],
      san: "4...O-O",
      goal: "move",
    },
  ],
  replays: [],
  quiz: [],
  blocks: {
    how: [
      { kind: "figures", ids: ["castling-kingside", "castling-queenside"] },
    ],
    conditions: [
      {
        kind: "figures",
        ids: [
          "castling-blocked",
          "castling-in-check",
          "castling-through-check",
          "castling-into-check",
        ],
      },
    ],
    myths: [{ kind: "try", id: "castling-try-long" }],
    "on-site": [{ kind: "try", id: "castling-try-black" }],
  },
};

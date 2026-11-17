/**
 * /rules/chess/promotion 兵的升变 (规则小题, threads/49.md): promoting by a
 * step and by a capture, two 「试一试」 where the queen is the wrong choice
 * (a knight fork; a rook, because a queen stalemates), and the Saavedra
 * position (1895) as a replay. Which promotions win, draw or lose was
 * checked with Stockfish (threads/49-files/engine-checks.md); the tests
 * check what the rules can (the stalemate, the mate, the fork).
 * Words: promotion.content.ts.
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

/** The Saavedra position: White to move and win. */
export const SAAVEDRA_FEN = "8/8/1KP5/3r4/8/8/8/k7 w - - 0 1";

export const PROMOTION: TopicPage = {
  path: "/rules/chess/promotion",
  figures: [
    {
      id: "promotion-step",
      variant: "chess",
      fen: cpos("w", "Kc1 Pe7 Pa2 Pb2", "kh6 pg7 ph7"),
      marks: [arrow("e7", "e8"), ring("e8")],
    },
    {
      id: "promotion-capture",
      variant: "chess",
      fen: cpos("w", "Kc1 Pb7 Pa2", "kh6 ra8 nc8 pg7 ph7"),
      marks: [arrow("b7", "a8"), arrow("b7", "c8"), ring("a8 c8", "blue")],
    },
  ],
  tries: [
    {
      // e8=Q only draws (the black queen checks forever, Stockfish 0.00);
      // e8=N+ forks the king and the queen and wins (mate in 20).
      id: "promotion-try-knight",
      fen: "8/2q1P1k1/8/8/8/8/PP6/7K w - - 0 1",
      solution: [cmv("e7e8n"), cmv("g7g6"), cmv("e8c7")],
      san: "e8=N+ Kg6 Nxc7",
      goal: "move",
    },
    {
      // c8=Q stalemates, a knight or bishop can't mate; c8=R mates in 2.
      id: "promotion-try-rook",
      fen: "8/k1P5/2K5/8/8/8/8/8 w - - 0 1",
      solution: [cmv("c7c8r"), cmv("a7a6"), cmv("c8a8")],
      san: "c8=R Ka6 Ra8#",
      goal: "move",
    },
  ],
  replays: [
    {
      id: "promotion-saavedra",
      fen: SAAVEDRA_FEN,
      moves: [
        "c6c7",
        "d5d6",
        "b6b5",
        "d6d5",
        "b5b4",
        "d5d4",
        "b4b3",
        "d4d3",
        "b3c2",
        "d3d4",
        "c7c8r",
        "d4a4",
        "c2b3",
      ],
      san: [
        "c7",
        "Rd6+",
        "Kb5",
        "Rd5+",
        "Kb4",
        "Rd4+",
        "Kb3",
        "Rd3+",
        "Kc2",
        "Rd4",
        "c8=R",
        "Ra4",
        "Kb3",
      ],
    },
  ],
  quiz: [],
  blocks: {
    what: [{ kind: "figures", ids: ["promotion-step", "promotion-capture"] }],
    knight: [{ kind: "try", id: "promotion-try-knight" }],
    rook: [{ kind: "try", id: "promotion-try-rook" }],
    saavedra: [{ kind: "replay", id: "promotion-saavedra" }],
  },
};

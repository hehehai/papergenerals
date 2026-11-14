/**
 * /chess-for-kids 少儿国际象棋入门: its 「试一试」 board — a back-rank
 * mate in one with the rook (tests: legal, one answer only). The words
 * are in chess-for-kids.content.ts.
 */
import { cmv, cpos } from "./coords";
import type { Figure, Puzzle } from "./types";

export const CHESS_KIDS_PUZZLE: Puzzle & { san: string } = {
  id: "chess-kids-back-rank",
  variant: "chess",
  fen: cpos("w", "Kg1 Rd1 Pf2 Pg2 Ph2", "kg8 nb6 pa7 pf7 pg7 ph7"),
  solution: [cmv("d1d8")],
  san: "Rd8#",
};

export const CHESS_KIDS_FIGURES: Figure[] = [
  {
    id: `${CHESS_KIDS_PUZZLE.id}-try`,
    variant: "chess",
    fen: CHESS_KIDS_PUZZLE.fen,
  },
];

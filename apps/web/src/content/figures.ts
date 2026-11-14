/**
 * Every diagram of the content pages, by id: the dev page /dev/diagram
 * draws them, scripts/content-diagrams.mjs exports them to
 * public/images/content/, and the tests check each position.
 */
import {
  XIANGQI_MATES,
  patternFigure,
  puzzleFigure,
} from "./checkmates/xiangqi";
import { FAMOUS_GAMES } from "./games";
import type { FamousGame } from "./games/types";
import { CHESS_RULE_FIGURES, XIANGQI_RULE_FIGURES } from "./rules/figures";
import type { Figure } from "./types";
import { CHESS_KIDS_FIGURES } from "./chess-kids";
import { CHESS_TERM_FIGURES } from "./chess-terms";
import { PIECE_VALUE_FIGURES } from "./piece-values";

export { FAMOUS_GAMES };

function gameFigures(game: FamousGame): Figure[] {
  return [
    ...game.figures.map((f) => ({
      id: f.id,
      variant: game.variant,
      fen: f.fen,
      ...(f.marks && { marks: f.marks }),
    })),
    ...game.puzzles.map((p) => ({
      id: p.id,
      variant: game.variant,
      fen: p.fen,
    })),
  ];
}

export const ALL_FIGURES: Figure[] = [
  ...XIANGQI_RULE_FIGURES,
  ...CHESS_RULE_FIGURES,
  ...XIANGQI_MATES.flatMap((m) => [patternFigure(m), puzzleFigure(m)]),
  ...FAMOUS_GAMES.flatMap(gameFigures),
  // 第三批 C (threads/35.md): piece values, chess terms, chess for kids
  ...PIECE_VALUE_FIGURES,
  ...CHESS_TERM_FIGURES,
  ...CHESS_KIDS_FIGURES,
];

export const figureById = (id: string): Figure | undefined =>
  ALL_FIGURES.find((f) => f.id === id);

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
import { CHESS_MATE_FIGURES } from "./checkmates/chess";
import { SCHOLARS_FIGURES } from "./checkmates/scholars-mate";
import { KRK_ALL_FIGURES } from "./endgames/king-and-rook";
import { FAMOUS_GAMES } from "./games";
import type { FamousGame } from "./games/types";
import { OPENING_FIGURES } from "./openings/chess";
import { CHESS_RULE_FIGURES, XIANGQI_RULE_FIGURES } from "./rules/figures";
import { SHOGI_RULE_FIGURES } from "./rules/shogi";
import { TACTICS_FIGURES } from "./tactics/chess";
import type { Figure } from "./types";
import { CHESS_KIDS_FIGURES } from "./chess-kids";
import { CHESS_TERM_FIGURES } from "./chess-terms";
import { PIECE_VALUE_FIGURES } from "./piece-values";
import { RULE_TOPIC_FIGURES } from "./rules/topic-pages";
import { LINE_FIGURES } from "./tactics/lines";
import { KQK_ALL_FIGURES } from "./endgames/king-and-queen";
import { XIANGQI_PIECES_FIGURES } from "./xiangqi-pieces";
import { HISTORY_CHESS_FIGURES } from "./history-chess";
import { STRATEGY_ALL_FIGURES } from "./strategy";
import { ITALIAN_ALL_FIGURES } from "./openings/italian-game";
import { XIANGQI_OPENING_ALL_FIGURES } from "./openings/xiangqi";
import { WCC2026_FIGURES } from "./players/wcc-2026";
import { PRODIGY_FIGURES } from "./players/chess-prodigies";
import { POLGAR_FIGURES } from "./players/judit-polgar";
import { MORPHY_FIGURES } from "./players/paul-morphy";
import { XIANGQI_MASTERS_FIGURES } from "./xiangqi-masters";
import { MIKHAIL_TAL_FIGURES } from "./players/mikhail-tal";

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
  ...SHOGI_RULE_FIGURES,
  ...XIANGQI_MATES.flatMap((m) => [patternFigure(m), puzzleFigure(m)]),
  ...FAMOUS_GAMES.flatMap(gameFigures),
  // Third batch (2026-11, threads/33): chess checkmates, Scholar's Mate, king and rook.
  ...CHESS_MATE_FIGURES,
  ...SCHOLARS_FIGURES,
  ...KRK_ALL_FIGURES,
  ...TACTICS_FIGURES,
  ...OPENING_FIGURES,
  // 第三批 C (threads/35.md): piece values, chess terms, chess for kids
  ...PIECE_VALUE_FIGURES,
  ...CHESS_TERM_FIGURES,
  ...CHESS_KIDS_FIGURES,
  // 第四批 A (threads/49.md): castling, en passant, promotion, stalemate
  ...RULE_TOPIC_FIGURES,
  // 第四批 B (threads/50.md): pin, skewer, discovered attack, king and queen
  ...LINE_FIGURES,
  ...KQK_ALL_FIGURES,
  // 第四批 C (threads/51.md): xiangqi pieces (benefits-of-chess reuses checkmate puzzles)
  ...XIANGQI_PIECES_FIGURES,
  // History (threads/57.md): old vs new queen and bishop, the 1475 mate
  ...HISTORY_CHESS_FIGURES,
  // 第五批 (threads/62.md): chess strategy for beginners
  ...STRATEGY_ALL_FIGURES,
  // 第五批 (threads/63.md): the Italian Game
  ...ITALIAN_ALL_FIGURES,
  // 第五批 (threads/64.md): xiangqi openings
  ...XIANGQI_OPENING_ALL_FIGURES,
  // Players & events (threads/72.md): World Chess Championship 2026 Game 6
  ...WCC2026_FIGURES,
  // Players (threads/73.md): chess prodigies diagram & two puzzles
  ...PRODIGY_FIGURES,
  // Players (threads/91.md): Judit Polgár diagram & two puzzles
  ...POLGAR_FIGURES,
  // Players (threads/92.md): Paul Morphy opening principles, 1857 game & two puzzles
  ...MORPHY_FIGURES,
  // Players (threads/74.md): xiangqi masters puzzles
  ...XIANGQI_MASTERS_FIGURES,
  // Players (threads/93.md): Mikhail Tal diagrams & two puzzles
  ...MIKHAIL_TAL_FIGURES,
];

export const figureById = (id: string): Figure | undefined =>
  ALL_FIGURES.find((f) => f.id === id);

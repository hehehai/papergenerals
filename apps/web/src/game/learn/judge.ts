/**
 * 新手教程 step logic without React: games of a step, judging a practice
 * move (right / why it's wrong), quiz answers, which voiced line explains
 * a mistake. Unit-tested in game/__tests__/learn-xiangqi.test.ts and
 * learn-chess.test.ts.
 */
import {
  ChessGame,
  createGame,
  gameFromMoves,
  type Move,
  type Square,
  type Variant,
  type VariantGame,
  whyIllegalChess,
  whyIllegalXiangqi,
} from "@papergenerals/game";
import type { LessonStep, PracticeGoal, PracticeStep, QuizStep } from "./types";

const same = (a: Square, b: Square) => a[0] === b[0] && a[1] === b[1];
export const sameMove = (a: Move, b: Move) =>
  same(a.from, b.from) && same(a.to, b.to);

/** A step's game after `moves` from its position. */
export const stepGame = (
  variant: Variant,
  step: LessonStep,
  moves: readonly Move[] = []
): VariantGame =>
  moves.length
    ? gameFromMoves(variant, moves, step.fen)
    : createGame(variant, step.fen);

/**
 * Why the side to move may not play `move` in `game`, in words (a reason
 * code: `horse_leg`, `castle_through_check`…), or null when it is legal.
 * Chess needs the whole position (castling rights, en passant), so this
 * takes the game, not just the board.
 */
export function whyIllegal(
  variant: Variant,
  game: VariantGame,
  move: Move
): string | null {
  switch (variant) {
    case "xiangqi":
      return whyIllegalXiangqi(game.board, game.turn, move);
    case "chess":
      return game instanceof ChessGame ? whyIllegalChess(game.fen, move) : null;
    default:
      return null;
  }
}

/** Does this (legal) move reach the goal? `after` is the game after it. */
export function goalReached(
  goal: PracticeGoal,
  move: Move,
  after: VariantGame
): boolean {
  if ("moves" in goal) return goal.moves.some((m) => sameMove(m, move));
  switch (goal.kind) {
    case "any":
      return true;
    case "check":
      return after.inCheck || (after.over && after.reason === "checkmate");
    case "mate":
      return (
        after.over && after.result !== "draw" && after.result !== after.turn
      );
  }
}

export type PracticeVerdict =
  | { ok: true; after: VariantGame }
  /**
   * `reason`: the explainer's code (蹩马腿 `horse_leg`…), `wrong_piece`
   * (not the piece of the lesson), `not_task` (legal, not the task),
   * `not_check` / `not_mate` (puzzles), `stalemate` (chess: a mate puzzle
   * answered with a stalemate, a draw).
   */
  | { ok: false; reason: string };

/** Judge the player's move in stage `stage` of a practice step. */
export function judgePractice(
  variant: Variant,
  step: PracticeStep,
  stage: number,
  game: VariantGame,
  move: Move
): PracticeVerdict {
  const illegal = whyIllegal(variant, game, move);
  if (illegal) return { ok: false, reason: illegal };
  const goal = step.stages[stage]!.goal;
  // A promotion without its piece (the page always asks): a queen.
  const played: Move =
    !move.promotion && game.needsPromotion(move.from, move.to)
      ? { ...move, promotion: "Q" }
      : move;
  const after = gameFromMoves(variant, [...game.moves, played], step.fen);
  if (goalReached(goal, move, after)) return { ok: true, after };
  // A lesson about one piece: another piece moved.
  if ("moves" in goal && !goal.moves.some((m) => same(m.from, move.from)))
    return { ok: false, reason: "wrong_piece" };
  if ("kind" in goal && goal.kind === "check")
    return { ok: false, reason: "not_check" };
  if ("kind" in goal && goal.kind === "mate")
    // Chess: no move and not in check is a draw (逼和), not a win.
    return {
      ok: false,
      reason: after.reason === "stalemate" ? "stalemate" : "not_mate",
    };
  return { ok: false, reason: "not_task" };
}

/** Is this the answer of a quiz? */
export function quizRight(
  step: QuizStep,
  answer: { choice: number } | { square: Square }
): boolean {
  if ("choice" in step.answer)
    return "choice" in answer && answer.choice === step.answer.choice;
  return (
    "square" in answer &&
    step.answer.squares.some((s) => same(s, answer.square))
  );
}

/**
 * The dictionary path (audio key) of the line explaining a mistake: the
 * step's own `wrong.<reason>` when it has one, else the course's shared
 * line. `hasOwn` tells whether the step has its own line for the reason.
 */
export function mistakeKey(
  stepId: string,
  reason: string,
  hasOwn: boolean
): string {
  if (hasOwn) return `steps-${stepId}-wrong-${reason}`;
  if (reason === "not_mate") return "notMate";
  if (reason === "not_check") return "notCheck";
  return `why-${reason}`;
}

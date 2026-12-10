/**
 * 新手教程 step logic without React: games of a step, judging a practice
 * move (right / why it's wrong), quiz answers, which voiced line explains
 * a mistake. Unit-tested in game/__tests__/learn-xiangqi.test.ts and
 * learn-chess.test.ts.
 */
import {
  createGame,
  gameFromMoves,
  sameSquare,
  type Move,
  type Square,
  type Variant,
  type VariantGame,
} from "@papergenerals/game";
import { whyIllegal } from "../why-illegal";
import type { LessonStep, PracticeGoal, PracticeStep, QuizStep } from "./types";

// (moved to game/why-illegal.ts: the content pages' puzzles use it too)
export { whyIllegal };

/**
 * The same squares (chess goals match any pawn promotion piece; shogi goals
 * with an explicit `promote` boolean require matching promotion choice).
 */
const sameFromTo = (goalMove: Move, played: Move) =>
  (goalMove.from === null
    ? played.from === null && goalMove.drop === played.drop
    : played.from !== null && sameSquare(goalMove.from, played.from)) &&
  sameSquare(goalMove.to, played.to) &&
  (goalMove.promote === undefined ||
    Boolean(goalMove.promote) === Boolean(played.promote));

/** A step's game after `moves` from its position. */
export const stepGame = (
  variant: Variant,
  step: LessonStep,
  moves: readonly Move[] = []
): VariantGame =>
  moves.length
    ? gameFromMoves(variant, moves, step.fen)
    : createGame(variant, step.fen);

/** Does this (legal) move reach the goal? `after` is the game after it. */
export function goalReached(
  goal: PracticeGoal,
  move: Move,
  after: VariantGame
): boolean {
  if ("moves" in goal) return goal.moves.some((m) => sameFromTo(m, move));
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
  // A chess promotion without its piece (the page always asks): a queen.
  const played: Move =
    variant === "chess" &&
    move.from &&
    !move.promotion &&
    game.needsPromotion(move.from, move.to)
      ? { ...move, promotion: "Q" }
      : move;
  const after = gameFromMoves(variant, [...game.moves, played], step.fen);
  if (goalReached(goal, move, after)) return { ok: true, after };
  // A lesson about one piece: another piece moved.
  if (
    "moves" in goal &&
    !goal.moves.some((m) =>
      m.from === null
        ? move.from === null && m.drop === move.drop
        : move.from !== null && sameSquare(m.from, move.from)
    )
  )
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
    step.answer.squares.some((s) => sameSquare(s, answer.square))
  );
}

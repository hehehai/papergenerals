/**
 * The checks every 每日一题 puzzle passes (scripts/puzzles.ts keeps only
 * puzzles that pass; content/__tests__/puzzles.test.ts runs them again on
 * the whole library). Not imported by pages.
 *
 * - The position is legal (xiangqiPositionProblems / chess.js) and the side
 *   not to move is not in check.
 * - Every move of the solution is legal.
 * - Mate puzzles (★, ★★★): the last move wins — chess checkmate, xiangqi
 *   将死 (a check, not only 困毙). At every step the solver's move is the
 *   only one that wins that fast (the last step of a mate in two may have
 *   other mates: the board accepts any mate there), and there is no faster
 *   win.
 * - Win-a-piece puzzles (★★): the solver's last move captures (not a
 *   promotion), the line itself wins at least MIN_GAIN and keeps it after
 *   the answer; by a material-only search (tactics.ts) no other move at any
 *   step wins anything at all (nor comes within MARGIN of the answer); no
 *   mate in two.
 */
import {
  boardFromFen,
  createGame,
  forcedWins,
  gameFromMoves,
  materialRival,
  materialScores,
  type Move,
  positionKey,
  sameSquare,
  sideToMoveLost,
  ChessGame,
  type VariantGame,
  xiangqiPositionProblems,
  ChessEnginePosition,
} from "@papergenerals/game";
import { type DailyPuzzle, solverMoves } from "./types";

/** ★★: what the solution must win (pawn = 1), and by how much it must beat every other move. */
export const MIN_GAIN = 3;
export const MARGIN = 2;
/** Plies searched after the solver's move when k of its moves are left: the answer, the next move, … */
export const PLIES_AFTER = (k: number) => 2 * k - 1;

export const sameMove = (a: Move, b: Move) =>
  (a.from === null
    ? b.from === null && a.drop === b.drop
    : b.from !== null && sameSquare(a.from, b.from)) &&
  sameSquare(a.to, b.to) &&
  (a.promotion ?? "Q") === (b.promotion ?? "Q");

/** The FEN of a game's position. */
export function fenOf(game: VariantGame): string {
  return game instanceof ChessGame
    ? game.fen
    : positionKey(game.board, game.turn);
}

/** Why a position can't be a puzzle (empty: fine). */
export function positionProblems(
  variant: "chess" | "xiangqi",
  fen: string
): string[] {
  if (variant === "xiangqi") {
    const { board, turn } = boardFromFen(fen);
    return xiangqiPositionProblems(board, turn);
  }
  try {
    createGame("chess", fen);
  } catch (error) {
    return [String(error)];
  }
  const pos = ChessEnginePosition.fromFen(fen);
  return pos.inCheck(pos.side ^ 1) ? ["side not to move in check"] : [];
}

/** The FENs before each of the solver's moves. */
function solverFens(p: DailyPuzzle): string[] {
  const fens: string[] = [];
  for (let i = 0; i < p.solution.length; i += 2)
    fens.push(fenOf(gameFromMoves(p.variant, p.solution.slice(0, i), p.fen)));
  return fens;
}

/** Everything wrong with a puzzle (empty: it is fine). */
export function puzzleProblems(p: DailyPuzzle): string[] {
  const problems = positionProblems(p.variant, p.fen);
  if (problems.length) return problems;
  if (p.solution.length % 2 === 0) return ["the solver must play last"];
  let end: VariantGame;
  try {
    end = gameFromMoves(p.variant, p.solution, p.fen);
  } catch (error) {
    return [String(error)];
  }
  const n = solverMoves(p);
  const fens = solverFens(p);
  const solver = createGame(p.variant, p.fen).turn;

  if (p.level !== 2) {
    if (n !== p.level - (p.level === 3 ? 1 : 0))
      return [`level ${p.level} needs ${p.level === 1 ? 1 : 2} moves`];
    if (!end.over || end.result !== solver)
      return ["the last move doesn't win"];
    if (end.reason !== "checkmate") return [`ends by ${end.reason}`];
    if (n > 1 && forcedWins(p.variant, p.fen, n - 1).length)
      return ["there is a faster win"];
    for (let i = 0; i < n; i++) {
      const wins = forcedWins(p.variant, fens[i]!, n - i);
      const mine = p.solution[2 * i]!;
      const last = i === n - 1 && n > 1;
      if (!wins.some((w) => sameMove(w, mine)))
        return [`step ${i + 1} doesn't win`];
      if (!last && wins.length !== 1)
        return [`step ${i + 1} has ${wins.length} winning moves`];
    }
    return [];
  }

  // ★★ win a piece
  if (n > 2) return ["win-a-piece puzzles are one or two moves"];
  if (end.over) return ["a win-a-piece puzzle ends the game"];
  if (forcedWins(p.variant, p.fen, 2).length) return ["there is a mate"];
  // The win is on the board: the solver's last move takes something (not
  // a promotion), the line itself wins MIN_GAIN, and keeps it.
  const last = end.moves[end.moves.length - 1]!;
  if (!last.captured) return ["the last move doesn't capture"];
  if (last.promotion) return ["the last move promotes"];
  const before = materialScores(p.variant, p.fen, 0).now;
  const after = fenOf(end);
  const onBoard = -materialScores(p.variant, after, 0).now - before;
  if (onBoard < MIN_GAIN) return [`the line wins only ${onBoard}`];
  const replies = materialScores(p.variant, after, 1).moves;
  const kept = -(replies[0]?.score ?? 0) - before;
  if (kept < MIN_GAIN) return [`keeps only ${kept}`];
  for (let i = 0; i < n; i++) {
    // After the solver's move: the answer, …, then captures until quiet.
    const res = materialRival(
      p.variant,
      fens[i]!,
      PLIES_AFTER(n - i),
      p.solution[2 * i]!,
      MARGIN,
      // Every other move wins nothing at all: a child who takes something
      // else is never told 「不对」 for a good move.
      0
    );
    if (!res) return [`step ${i + 1} is not legal`];
    if (i === 0 && res.score - res.now < MIN_GAIN)
      return [`gains only ${res.score - res.now}`];
    if (res.rival) return [`step ${i + 1}: another move wins something`];
  }
  return [];
}

/** The defender is out of moves (used by the generator). */
export const isLost = sideToMoveLost;

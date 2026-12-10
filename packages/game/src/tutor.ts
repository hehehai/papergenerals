/**
 * 教学电脑: the very weak computer of the lessons' graduation games (新手教程
 * 毕业实战). It is meant to lose: it takes a piece left hanging (so the
 * player learns to protect them) and only sometimes looks one move ahead to
 * dodge a mate; otherwise it moves at random. Works for every variant.
 */
import type { Move, Square } from "./board";
import type { VariantGame } from "./game";
import { ShogiGame } from "./shogi/game";
import { legalShogiMoves } from "./shogi/rules";
import { gameFromMoves } from "./variant-rules";
import type { Variant } from "./variant";

export interface TutorOptions {
  /** Random numbers in [0, 1) (seed it for tests). Default Math.random. */
  rng?: () => number;
  /**
   * How often it looks for a mate it could walk into (0..1). Default 0.5:
   * half of its moves are careless.
   */
  care?: number;
}

/** Every legal move of the side to move (chess pawns promote to a queen; shogi includes drops & promotions). */
export function legalMovesOf(game: VariantGame): Move[] {
  if (game instanceof ShogiGame) {
    return legalShogiMoves(game.board, game.hands, game.turn);
  }
  const out: Move[] = [];
  game.board.forEach((row, y) =>
    row.forEach((p, x) => {
      if (!p || p.side !== game.turn) return;
      const from: Square = [x, y];
      for (const to of game.legalTargets(from))
        out.push(
          game.needsPromotion(from, to)
            ? { from, to, promotion: "Q" }
            : { from, to }
        );
    })
  );
  return out;
}

/** The side to move can mate at once. */
function canMateNow(variant: Variant, fen: string | undefined, moves: Move[]) {
  const game = gameFromMoves(variant, moves, fen);
  for (const m of legalMovesOf(game)) {
    const next = gameFromMoves(variant, [...moves, m], fen);
    if (next.over && next.result === game.turn) return true;
  }
  return false;
}

/**
 * The teaching computer's move after `moves` (from `fen`), or null when the
 * game is over / it has no move.
 */
export function tutorMove(
  variant: Variant,
  fen: string | undefined,
  moves: readonly Move[],
  { rng = Math.random, care = 0.5 }: TutorOptions = {}
): Move | null {
  const game = gameFromMoves(variant, moves, fen);
  if (game.over) return null;
  const options = legalMovesOf(game);
  if (!options.length) return null;
  const history = [...moves];
  const pick = (list: Move[]) => list[Math.floor(rng() * list.length)]!;
  // A piece left hanging: take it (nothing can take back on that square).
  const free = options.filter((m) => {
    if (!game.board[m.to[1]]?.[m.to[0]]) return false;
    const after = gameFromMoves(variant, [...history, m], fen);
    if (after.over) return true;
    return !legalMovesOf(after).some(
      (r) => r.to[0] === m.to[0] && r.to[1] === m.to[1]
    );
  });
  if (free.length) return pick(free);
  if (rng() < care) {
    const safe = options.filter(
      (m) => !canMateNow(variant, fen, [...history, m])
    );
    if (safe.length) return pick(safe);
  }
  return pick(options);
}

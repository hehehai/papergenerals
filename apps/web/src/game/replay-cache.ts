import {
  createGame,
  DEFAULT_VARIANT,
  type Board,
  type Move,
  type MoveRecord,
  piecesOn,
  sameMove,
  type Side,
  type Square,
  type Variant,
  type VariantGame,
  variantInfo,
} from "@papergenerals/game";

export interface Replayed {
  /** The game after the moves. Shared with the cache: read it, never play on it. */
  game: VariantGame;
  /** Captured piece ids per owner side, in capture order. */
  lost: Record<Side, number[]>;
  /** The move records (a snapshot of `game.moves`). */
  records: MoveRecord[];
}

/**
 * Incremental replay for game screens: keeps the last game and only plays
 * the new moves when the list grows (a room receiving one move, 人机
 * committing one), instead of replaying the whole game on every move and
 * click (chess.js generates every move once per ply — a long game took
 * 100+ ms on phones). A list that is not a continuation (undo, rematch,
 * another game) replays from the start. Stops at the first illegal move,
 * like `replay()`.
 */
export class ReplayCache {
  private variant: Variant = DEFAULT_VARIANT;
  private fen: string | undefined = undefined;
  private moves: Move[] = [];
  private game: VariantGame | null = null;
  private lost: Record<Side, number[]> = { r: [], b: [] };
  private last: Replayed | null = null;

  /**
   * The game after `moves` of `variant`, from the initial position or from
   * `fen` (人机 from a position, content pages).
   */
  get(
    moves: readonly Move[],
    variant: Variant = DEFAULT_VARIANT,
    fen?: string
  ): Replayed {
    let game = this.game;
    const continues =
      game &&
      this.variant === variant &&
      this.fen === fen &&
      moves.length >= this.moves.length &&
      this.moves.every((m, i) => sameMove(m, moves[i]!));
    if (!game || !continues) {
      game = this.game = createGame(variant, fen);
      this.variant = variant;
      this.fen = fen;
      this.moves = [];
      this.lost = { r: [], b: [] };
      this.last = null;
    }
    let changed = false;
    for (let i = this.moves.length; i < moves.length; i++) {
      const m = moves[i]!;
      const before = piecesOn(game.board);
      const res = game.play(m, game.turn);
      if (!res.ok) break;
      changed = true;
      this.moves.push(m);
      const after = new Set(piecesOn(game.board).map(({ piece }) => piece.id));
      for (const { piece } of before)
        if (!after.has(piece.id)) this.lost[piece.side].push(piece.id);
    }
    if (changed || !this.last)
      this.last = {
        game,
        lost: { r: [...this.lost.r], b: [...this.lost.b] },
        records: game.moves.slice(),
      };
    return this.last;
  }
}

/** The square of `side`'s king (chess check ring), or null. */
function kingSquare(board: Board, side: Side): Square | null {
  for (const { piece, square } of piecesOn(board))
    if (piece.side === side && piece.type === "K") return square;
  return null;
}

/** Chess / Shogi: the king to ring (the side to move is in check), else null. */
export function checkSquare(game: VariantGame): Square | null {
  if (!variantInfo(game.variant).checkRing || !game.inCheck) return null;
  return kingSquare(game.board, game.turn);
}

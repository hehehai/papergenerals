import {
  at,
  type Board,
  type Move,
  other,
  type Side,
  type Square,
} from "../board";
import type {
  EndReason,
  GameResult,
  MoveRecord,
  PlayResult,
  VariantGame,
} from "../game";
import {
  applyMove,
  hasAnyLegalMove,
  inCheck,
  initialBoard,
  isLegalMove,
  legalMoves,
  notation,
  positionKey,
  wxfNotation,
} from "./rules";

/** Plies without a capture before the game is drawn (60 moves each). */
export const NO_CAPTURE_PLY_LIMIT = 120;

/**
 * Authoritative xiangqi game state (the `xiangqi` VariantGame). Used by the
 * room server (Durable Object) and by clients to replay a move list.
 */
export class XiangqiGame implements VariantGame {
  readonly variant = "xiangqi" as const;
  board: Board = initialBoard();
  turn: Side = "r";
  moves: MoveRecord[] = [];
  result: GameResult | null = null;
  reason: EndReason | null = null;
  private keys: string[] = [positionKey(this.board, "r")];
  private pliesSinceCapture = 0;

  static fromMoves(moves: readonly Move[]): XiangqiGame {
    const game = new XiangqiGame();
    for (const m of moves) {
      const res = game.play(m, game.turn);
      if (!res.ok)
        throw new Error(`Invalid move list at ply ${game.moves.length}`);
    }
    return game;
  }

  get over() {
    return this.result !== null;
  }

  get inCheck() {
    return inCheck(this.board, this.turn);
  }

  play(move: Move, side: Side): PlayResult {
    if (this.over) return { ok: false, error: "game_over" };
    if (side !== this.turn) return { ok: false, error: "not_your_turn" };
    // Nothing promotes in xiangqi.
    if (move.promotion !== undefined || !isLegalMove(this.board, side, move))
      return { ok: false, error: "illegal" };

    const text = notation(this.board, move);
    const wxf = wxfNotation(this.board, move);
    const { board, captured } = applyMove(this.board, move);
    this.board = board;
    this.turn = other(side);
    const check = inCheck(board, this.turn);
    const record: MoveRecord = {
      from: [move.from[0], move.from[1]],
      to: [move.to[0], move.to[1]],
      notation: text,
      wxf,
      captured: captured?.type ?? null,
      check,
    };
    this.moves.push(record);
    this.keys.push(positionKey(board, this.turn));
    this.pliesSinceCapture = captured ? 0 : this.pliesSinceCapture + 1;
    this.evaluateEnd();
    return { ok: true, record };
  }

  resign(side: Side) {
    if (!this.over) this.finish(other(side), "resign");
  }

  timeout(side: Side) {
    if (!this.over) this.finish(other(side), "timeout");
  }

  abandon(side: Side) {
    if (!this.over) this.finish(other(side), "abandon");
  }

  agreeDraw() {
    if (!this.over) this.finish("draw", "agreement");
  }

  private finish(result: GameResult, reason: EndReason) {
    this.result = result;
    this.reason = reason;
  }

  private evaluateEnd() {
    // No legal move = loss in xiangqi (both checkmate and stalemate).
    if (!hasAnyLegalMove(this.board, this.turn)) {
      this.finish(other(this.turn), this.inCheck ? "checkmate" : "stalemate");
      return;
    }
    // Threefold repetition. Simplified Asian rule: if only one side gave
    // check with every move inside the repeating cycle, that side loses.
    const key = this.keys[this.keys.length - 1]!;
    const seen: number[] = [];
    this.keys.forEach((k, i) => k === key && seen.push(i));
    if (seen.length >= 3) {
      const start = seen[seen.length - 3]!;
      const cycle = this.moves.slice(start); // moves[i] leads to keys[i + 1]
      const perpetual = (s: Side) => {
        // ply i (0-based) was played by red when i is even.
        const own = cycle.filter(
          (_, j) => ((start + j) % 2 === 0 ? "r" : "b") === s
        );
        return own.length > 0 && own.every((m) => m.check);
      };
      const r = perpetual("r");
      const b = perpetual("b");
      if (r !== b) this.finish(r ? "b" : "r", "perpetual_check");
      else this.finish("draw", "repetition");
      return;
    }
    if (this.pliesSinceCapture >= NO_CAPTURE_PLY_LIMIT)
      this.finish("draw", "move_limit");
  }

  legalTargets(from: Square): Square[] {
    return legalMoves(this.board, from[0], from[1]);
  }

  /** Nothing promotes in xiangqi. */
  needsPromotion(_from: Square, _to: Square): boolean {
    return false;
  }

  /** Who moves a piece on this square (helper for UIs). */
  ownerAt(x: number, y: number): Side | null {
    return at(this.board, [x, y])?.side ?? null;
  }
}

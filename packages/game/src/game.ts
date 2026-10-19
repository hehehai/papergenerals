import {
  applyMove,
  at,
  type Board,
  hasAnyLegalMove,
  inCheck,
  initialBoard,
  isLegalMove,
  type Move,
  notation,
  other,
  type PieceType,
  positionKey,
  type Side,
  wxfNotation,
} from "./rules";

export type GameResult = Side | "draw";

export type EndReason =
  | "checkmate"
  | "stalemate"
  | "resign"
  | "timeout"
  | "repetition"
  | "perpetual_check"
  | "move_limit"
  | "agreement"
  | "abandon";

export interface MoveRecord extends Move {
  /** Chinese notation (炮二平五), shown on Chinese pages. */
  notation: string;
  /**
   * WXF notation (C2.5), shown on English pages. Clients show the records of
   * their own replay of the move list (`replay()`), so records received
   * from an older server without it are never displayed.
   */
  wxf: string;
  captured: PieceType | null;
  check: boolean;
}

/** Plies without a capture before the game is drawn (60 moves each). */
export const NO_CAPTURE_PLY_LIMIT = 120;

export type MoveError = "game_over" | "not_your_turn" | "illegal";

/**
 * Authoritative game state. Used by the room server (Durable Object) and by
 * clients to replay a move list.
 */
export class XiangqiGame {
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

  play(
    move: Move,
    side: Side
  ): { ok: true; record: MoveRecord } | { ok: false; error: MoveError } {
    if (this.over) return { ok: false, error: "game_over" };
    if (side !== this.turn) return { ok: false, error: "not_your_turn" };
    if (!isLegalMove(this.board, side, move))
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

  /** Who moves a piece on this square (helper for UIs). */
  ownerAt(x: number, y: number): Side | null {
    return at(this.board, [x, y])?.side ?? null;
  }
}

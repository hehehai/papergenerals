/**
 * Authoritative Japanese Shogi game state (`ShogiGame implements VariantGame`).
 * Supports 9×9 board, hands/drops, optional & forced promotion, Nifu,
 * Uchifuzume, 4-fold Sennichite, Perpetual Check Sennichite, and 256-ply limit.
 */
import {
  at,
  type Board,
  type Move,
  other,
  type ShogiHandPieceType,
  type Side,
  type Square,
} from "../board";
import type {
  EndReason,
  GameResult,
  MoveRecord,
  PlayResult,
  ShogiHands,
  VariantGame,
} from "../game";
import { shogiNotation } from "./notation";
import {
  applyShogiMove,
  hasAnyLegalShogiMove,
  inCheckShogi,
  initialShogiPosition,
  isLegalShogiMove,
  legalBoardMovesFrom,
  legalDropTargetsFor,
  promotionMode,
  shogiPositionProblems,
} from "./rules";
import { cloneShogiHands, parseSfen, shogiPositionKey, toSfen } from "./sfen";

/** MVP move-limit draw (256 plies, matching Japanese online Shogi servers). */
export const SHOGI_MOVE_LIMIT = 256;

export class ShogiGame implements VariantGame {
  readonly variant = "shogi" as const;
  board: Board;
  hands: ShogiHands;
  turn: Side;
  moves: MoveRecord[] = [];
  result: GameResult | null = null;
  reason: EndReason | null = null;
  /** Initial SFEN (null = standard initial position). */
  readonly startFen: string | null;

  private keys: string[];
  /** `checks[k]` = whether the move that produced `keys[k]` gave check. */
  private checks: boolean[];
  private firstSide: Side;
  private nextPieceId = 100;

  constructor(sfen?: string) {
    if (sfen === undefined) {
      const init = initialShogiPosition();
      this.board = init.board;
      this.hands = init.hands;
      this.turn = "r";
      this.startFen = null;
    } else {
      const parsed = parseSfen(sfen);
      const problems = shogiPositionProblems(
        parsed.board,
        parsed.hands,
        parsed.turn
      );
      if (problems.length) {
        throw new Error(
          `Impossible shogi position (${problems.join(", ")}): ${sfen}`
        );
      }
      this.board = parsed.board;
      this.hands = parsed.hands;
      this.turn = parsed.turn;
      this.startFen = toSfen(
        this.board,
        this.hands,
        this.turn,
        parsed.moveNumber
      );
    }
    this.firstSide = this.turn;
    this.keys = [shogiPositionKey(this.board, this.hands, this.turn)];
    this.checks = [inCheckShogi(this.board, this.turn)];
    if (sfen !== undefined) this.evaluateEnd();
  }

  static fromMoves(moves: readonly Move[], sfen?: string): ShogiGame {
    const game = new ShogiGame(sfen);
    for (const m of moves) {
      const res = game.play(m, game.turn);
      if (!res.ok)
        throw new Error(`Invalid shogi move list at ply ${game.moves.length}`);
    }
    return game;
  }

  get over(): boolean {
    return this.result !== null;
  }

  get inCheck(): boolean {
    return inCheckShogi(this.board, this.turn);
  }

  toSfen(): string {
    return toSfen(this.board, this.hands, this.turn, this.moves.length + 1);
  }

  play(move: Move, side: Side): PlayResult {
    if (this.over) return { ok: false, error: "game_over" };
    if (side !== this.turn) return { ok: false, error: "not_your_turn" };
    if (!isLegalShogiMove(this.board, this.hands, side, move))
      return { ok: false, error: "illegal" };

    const targetBefore = at(this.board, move.to);
    const { notation, western } = shogiNotation(
      this.board,
      side,
      move,
      targetBefore !== null
    );

    const { board, hands, captured } = applyShogiMove(
      this.board,
      this.hands,
      side,
      move,
      this.nextPieceId++
    );
    this.board = board;
    this.hands = hands;
    this.turn = other(side);

    const check = inCheckShogi(board, this.turn);
    const record: MoveRecord = {
      from: move.from ? [move.from[0], move.from[1]] : null,
      to: [move.to[0], move.to[1]],
      ...(move.drop ? { drop: move.drop } : {}),
      ...(move.promote ? { promote: true } : {}),
      notation,
      wxf: western,
      captured: captured?.type ?? null,
      check,
    };
    this.moves.push(record);
    this.keys.push(shogiPositionKey(board, hands, this.turn));
    this.checks.push(check);
    this.evaluateEnd();
    return { ok: true, record };
  }

  resign(side: Side): void {
    if (this.over) return;
    this.result = other(side);
    this.reason = "resign";
  }

  timeout(side: Side): void {
    if (this.over) return;
    this.result = other(side);
    this.reason = "timeout";
  }

  abandon(side: Side): void {
    if (this.over) return;
    this.result = other(side);
    this.reason = "abandon";
  }

  agreeDraw(): void {
    if (this.over) return;
    this.result = "draw";
    this.reason = "agreement";
  }

  legalTargets(from: Square): Square[] {
    if (this.over) return [];
    const legal = legalBoardMovesFrom(this.board, this.hands, this.turn, from);
    const seen = new Set<number>();
    const out: Square[] = [];
    for (const m of legal) {
      const idx = m.to[1] * 9 + m.to[0];
      if (!seen.has(idx)) {
        seen.add(idx);
        out.push(m.to);
      }
    }
    return out;
  }

  legalDropTargets(piece: ShogiHandPieceType): Square[] {
    if (this.over) return [];
    return legalDropTargetsFor(this.board, this.hands, this.turn, piece);
  }

  promotionModeAt(from: Square, to: Square): "none" | "optional" | "forced" {
    if (this.over) return "none";
    return promotionMode(this.board, this.turn, from, to);
  }

  needsPromotion(from: Square, to: Square): boolean {
    return this.promotionModeAt(from, to) === "optional";
  }

  ownerAt(x: number, y: number): Side | null {
    return at(this.board, [x, y])?.side ?? null;
  }

  cloneHands(): ShogiHands {
    return cloneShogiHands(this.hands);
  }

  private evaluateEnd(): void {
    // 1. Checkmate / Stalemate (both lose in Shogi)
    if (!hasAnyLegalShogiMove(this.board, this.hands, this.turn)) {
      this.result = other(this.turn);
      this.reason = inCheckShogi(this.board, this.turn)
        ? "checkmate"
        : "stalemate";
      return;
    }

    // 2. 4-fold Sennichite / Perpetual Check Sennichite
    const lastIdx = this.keys.length - 1;
    const currentKey = this.keys[lastIdx]!;
    let count = 0;
    let firstIdx = -1;
    for (let i = 0; i <= lastIdx; i++) {
      if (this.keys[i] === currentKey) {
        if (firstIdx === -1) firstIdx = i;
        count++;
      }
    }
    if (count >= 4) {
      const perpetualChecker = this.detectPerpetualCheck(firstIdx, lastIdx);
      if (perpetualChecker) {
        this.result = other(perpetualChecker);
        this.reason = "perpetual_check";
      } else {
        this.result = "draw";
        this.reason = "repetition";
      }
      return;
    }

    // 3. 256-ply move limit draw
    if (this.moves.length >= SHOGI_MOVE_LIMIT) {
      this.result = "draw";
      this.reason = "move_limit";
    }
  }

  /**
   * Check whether one side gave check on every single one of their moves
   * between `firstIdx` and `lastIdx` (continuous check Sennichite).
   */
  private detectPerpetualCheck(firstIdx: number, lastIdx: number): Side | null {
    const moverAt = (ply: number): Side =>
      ply % 2 === 1 ? this.firstSide : other(this.firstSide);

    for (const side of ["r", "b"] as const) {
      let movesBySide = 0;
      let allChecks = true;
      for (let ply = firstIdx + 1; ply <= lastIdx; ply++) {
        if (moverAt(ply) === side) {
          movesBySide++;
          if (!this.checks[ply]) {
            allChecks = false;
            break;
          }
        }
      }
      if (movesBySide > 0 && allChecks) return side;
    }
    return null;
  }
}

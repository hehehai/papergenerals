/**
 * Core Japanese Shogi (日本将棋) rules: 9×9 board, 8 base pieces + 6 promoted
 * pieces, promotion zone & mandatory promotion, hands & drops, Nifu (二步),
 * dead-end drop bans, Uchifuzume (打步诘), and position validation.
 *
 * Strictly Apache-2.0 original implementation for Paper Generals.
 */
import {
  at,
  type Board,
  cloneBoard,
  type Move,
  other,
  type Piece,
  SHOGI_HAND_PIECE_TYPES,
  type ShogiHandPieceType,
  type ShogiPieceType,
  type Side,
  type Square,
} from "../board";
import type { ShogiHands } from "../game";
import { cloneShogiHands, parseSfen, SHOGI_START_SFEN } from "./sfen";
import {
  canPromoteShogiPiece,
  isShogiHandPiece,
  promoteShogiPiece,
  unpromoteShogiPiece,
} from "./symbols";

export const SHOGI_FILES = 9;
export const SHOGI_RANKS = 9;

export const isInsideShogi = (x: number, y: number): boolean =>
  x >= 0 && x < SHOGI_FILES && y >= 0 && y < SHOGI_RANKS;

export const shogiForward = (side: Side): 1 | -1 => (side === "r" ? 1 : -1);

/** Enemy camp (敌阵): Sente `y >= 6` (ranks a–c), Gote `y <= 2` (ranks g–i). */
export const inPromotionZone = (side: Side, y: number): boolean =>
  side === "r" ? y >= 6 : y <= 2;

/** True when a piece of `type` on rank `toY` would have no legal future moves. */
export function mustPromote(
  side: Side,
  type: ShogiPieceType,
  toY: number
): boolean {
  if (type === "P" || type === "L") return side === "r" ? toY === 8 : toY === 0;
  if (type === "N") return side === "r" ? toY >= 7 : toY <= 1;
  return false;
}

/** True when dropping `piece` onto `toY` is forbidden (dead-end square). */
export const isDeadDropSquare = (
  side: Side,
  piece: ShogiHandPieceType,
  toY: number
): boolean => mustPromote(side, piece, toY);

export function canPromoteOnMove(
  side: Side,
  type: ShogiPieceType,
  fromY: number,
  toY: number
): boolean {
  if (!canPromoteShogiPiece(type)) return false;
  return inPromotionZone(side, fromY) || inPromotionZone(side, toY);
}

/** Whether moving `from → to` cannot promote, may promote, or must promote. */
export function promotionMode(
  board: Board,
  side: Side,
  from: Square,
  to: Square
): "none" | "optional" | "forced" {
  const piece = at(board, from);
  if (!piece || piece.side !== side) return "none";
  const type = piece.type as ShogiPieceType;
  if (!canPromoteOnMove(side, type, from[1], to[1])) return "none";
  if (mustPromote(side, type, to[1])) return "forced";
  return "optional";
}

export function initialShogiPosition(): { board: Board; hands: ShogiHands } {
  const { board, hands } = parseSfen(SHOGI_START_SFEN);
  return { board, hands };
}

export function findShogiKing(board: Board, side: Side): Square | null {
  for (let y = 0; y < SHOGI_RANKS; y++) {
    const row = board[y]!;
    for (let x = 0; x < SHOGI_FILES; x++) {
      const p = row[x];
      if (p && p.side === side && p.type === "K") return [x, y];
    }
  }
  return null;
}

const ORTHO: readonly (readonly [number, number])[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];
const DIAG: readonly (readonly [number, number])[] = [
  [1, 1],
  [-1, 1],
  [1, -1],
  [-1, -1],
];
const ALL_DIRS: readonly (readonly [number, number])[] = [...ORTHO, ...DIAG];

/**
 * Step offsets for a piece of `type` belonging to `side` (non-sliding steps).
 */
function stepOffsets(
  type: ShogiPieceType,
  fwd: 1 | -1
): readonly (readonly [number, number])[] {
  switch (type) {
    case "K":
      return ALL_DIRS;
    case "G":
    case "+S":
    case "+N":
    case "+L":
    case "+P":
      return [
        [0, fwd],
        [-1, fwd],
        [1, fwd],
        [-1, 0],
        [1, 0],
        [0, -fwd],
      ];
    case "S":
      return [
        [0, fwd],
        [-1, fwd],
        [1, fwd],
        [-1, -fwd],
        [1, -fwd],
      ];
    case "N":
      return [
        [-1, 2 * fwd],
        [1, 2 * fwd],
      ];
    case "P":
      return [[0, fwd]];
    case "+R":
      return DIAG;
    case "+B":
      return ORTHO;
    default:
      return [];
  }
}

function slideDirs(
  type: ShogiPieceType,
  fwd: 1 | -1
): readonly (readonly [number, number])[] {
  switch (type) {
    case "R":
    case "+R":
      return ORTHO;
    case "B":
    case "+B":
      return DIAG;
    case "L":
      return [[0, fwd]];
    default:
      return [];
  }
}

/** Is square `[tx, ty]` attacked by any piece belonging to `bySide`? */
export function isSquareAttacked(
  board: Board,
  [tx, ty]: Square,
  bySide: Side
): boolean {
  // Direction from target back toward the attacker is `-fwd`.
  const fwd = shogiForward(bySide);
  const back = -fwd;

  // 1. Pawn: attacker is at (tx, ty + back)
  {
    const py = ty + back;
    if (isInsideShogi(tx, py)) {
      const p = board[py]![tx];
      if (p && p.side === bySide && p.type === "P") return true;
    }
  }

  // 2. Knight: attacker is at (tx ± 1, ty + 2 * back)
  {
    const ny = ty + 2 * back;
    if (ny >= 0 && ny < SHOGI_RANKS) {
      for (const nx of [tx - 1, tx + 1]) {
        if (nx >= 0 && nx < SHOGI_FILES) {
          const p = board[ny]![nx];
          if (p && p.side === bySide && p.type === "N") return true;
        }
      }
    }
  }

  // 3. Adjacent 1-step attackers (K, G/+S/+N/+L/+P, S, +R, +B)
  for (const [dx, dy] of ALL_DIRS) {
    const ax = tx + dx;
    const ay = ty + dy;
    if (!isInsideShogi(ax, ay)) continue;
    const p = board[ay]![ax];
    if (!p || p.side !== bySide) continue;
    const t = p.type as ShogiPieceType;
    if (t === "K") return true;
    // Relative vector from attacker (ax, ay) to target (tx, ty) is (-dx, -dy).
    const rdx = -dx;
    const rdy = -dy;
    const isDiag = rdx !== 0 && rdy !== 0;
    if (isDiag) {
      if (t === "+R" || t === "B" || t === "+B") return true;
      if (t === "S") return true;
      if (
        rdy === fwd &&
        (t === "G" || t === "+S" || t === "+N" || t === "+L" || t === "+P")
      )
        return true;
    } else {
      // Orthogonal step
      if (t === "R" || t === "+R" || t === "+B") return true;
      if (t === "G" || t === "+S" || t === "+N" || t === "+L" || t === "+P")
        return true;
      if (t === "S" && rdy === fwd) return true;
      if (t === "L" && rdy === fwd) return true;
    }
  }

  // 4. Orthogonal sliders (R, +R, and L from `back` direction)
  for (const [dx, dy] of ORTHO) {
    let ax = tx + dx;
    let ay = ty + dy;
    while (isInsideShogi(ax, ay)) {
      const p = board[ay]![ax];
      if (p) {
        if (p.side === bySide) {
          if (p.type === "R" || p.type === "+R") return true;
          if (dx === 0 && dy === back && p.type === "L") return true;
        }
        break;
      }
      ax += dx;
      ay += dy;
    }
  }

  // 5. Diagonal sliders (B, +B)
  for (const [dx, dy] of DIAG) {
    let ax = tx + dx;
    let ay = ty + dy;
    while (isInsideShogi(ax, ay)) {
      const p = board[ay]![ax];
      if (p) {
        if (p.side === bySide && (p.type === "B" || p.type === "+B"))
          return true;
        break;
      }
      ax += dx;
      ay += dy;
    }
  }

  return false;
}

export function inCheckShogi(board: Board, side: Side): boolean {
  const king = findShogiKing(board, side);
  if (!king) return false;
  return isSquareAttacked(board, king, other(side));
}

/** True if `side` already has an unpromoted pawn (`P`) on file `x`. */
export function hasUnpromotedPawnOnFile(
  board: Board,
  side: Side,
  x: number
): boolean {
  for (let y = 0; y < SHOGI_RANKS; y++) {
    const p = board[y]![x];
    if (p && p.side === side && p.type === "P") return true;
  }
  return false;
}

/** Pseudo-legal destination squares for the piece on `from`. */
export function pseudoDestinations(board: Board, from: Square): Square[] {
  const piece = at(board, from);
  if (!piece) return [];
  const [fx, fy] = from;
  const fwd = shogiForward(piece.side);
  const type = piece.type as ShogiPieceType;
  const out: Square[] = [];

  for (const [dx, dy] of stepOffsets(type, fwd)) {
    const tx = fx + dx;
    const ty = fy + dy;
    if (!isInsideShogi(tx, ty)) continue;
    const target = board[ty]![tx];
    if (!target || target.side !== piece.side) out.push([tx, ty]);
  }

  for (const [dx, dy] of slideDirs(type, fwd)) {
    let tx = fx + dx;
    let ty = fy + dy;
    while (isInsideShogi(tx, ty)) {
      const target = board[ty]![tx];
      if (!target) {
        out.push([tx, ty]);
      } else {
        if (target.side !== piece.side) out.push([tx, ty]);
        break;
      }
      tx += dx;
      ty += dy;
    }
  }

  return out;
}

/**
 * Apply a Shogi move (board move or drop) to cloned board & hands.
 * Does not check legality.
 */
export function applyShogiMove(
  board: Board,
  hands: ShogiHands,
  side: Side,
  move: Move,
  nextId = 100
): { board: Board; hands: ShogiHands; captured: Piece | null } {
  const nextBoard = cloneBoard(board);
  const nextHands = cloneShogiHands(hands);
  const [tx, ty] = move.to;

  if (move.from === null || move.drop) {
    const drop = move.drop!;
    nextHands[side][drop] = Math.max(0, nextHands[side][drop] - 1);
    nextBoard[ty]![tx] = { side, type: drop, id: nextId };
    return { board: nextBoard, hands: nextHands, captured: null };
  }

  const [fx, fy] = move.from;
  const moving = nextBoard[fy]![fx]!;
  const captured = nextBoard[ty]![tx] ?? null;
  nextBoard[fy]![fx] = null;
  const newType: ShogiPieceType = move.promote
    ? promoteShogiPiece(moving.type as ShogiPieceType)
    : (moving.type as ShogiPieceType);
  nextBoard[ty]![tx] = { side: moving.side, type: newType, id: moving.id };

  if (captured) {
    const base = unpromoteShogiPiece(captured.type as ShogiPieceType);
    if (isShogiHandPiece(base)) nextHands[side][base]++;
  }

  return { board: nextBoard, hands: nextHands, captured };
}

/**
 * Check if `defender` has ANY legal escape after a pawn was dropped at
 * `pawnSq` directly in front of `defender`'s king. Because the pawn is
 * adjacent to the king, no drop can interpose; only a king move or a
 * capture of `pawnSq` by another piece can escape.
 */
function hasEscapeFromPawnDrop(
  boardAfterDrop: Board,
  defender: Side,
  pawnSq: Square
): boolean {
  const [px, py] = pawnSq;
  const attacker = other(defender);
  const king = findShogiKing(boardAfterDrop, defender);
  if (!king) return true;

  // 1. Try all king moves (including capturing the dropped pawn).
  const [kx, ky] = king;
  for (const [dx, dy] of ALL_DIRS) {
    const nx = kx + dx;
    const ny = ky + dy;
    if (!isInsideShogi(nx, ny)) continue;
    const occ = boardAfterDrop[ny]![nx];
    if (occ && occ.side === defender) continue;
    const tmp = cloneBoard(boardAfterDrop);
    tmp[ny]![nx] = tmp[ky]![kx]!;
    tmp[ky]![kx] = null;
    if (!isSquareAttacked(tmp, [nx, ny], attacker)) return true;
  }

  // 2. Try capturing the dropped pawn with any non-king defender piece.
  for (let y = 0; y < SHOGI_RANKS; y++) {
    for (let x = 0; x < SHOGI_FILES; x++) {
      const p = boardAfterDrop[y]![x];
      if (!p || p.side !== defender || p.type === "K") continue;
      const dests = pseudoDestinations(boardAfterDrop, [x, y]);
      if (!dests.some(([dx, dy]) => dx === px && dy === py)) continue;
      // Promotion doesn't affect whether the king is in check after capturing pawnSq.
      const tmp = cloneBoard(boardAfterDrop);
      tmp[py]![px] = p;
      tmp[y]![x] = null;
      if (!isSquareAttacked(tmp, king, attacker)) return true;
    }
  }

  return false;
}

/**
 * True if dropping a pawn at `to` by `side` would be illegal Uchifuzume
 * (打步诘: dropping a pawn for immediate checkmate).
 * Assumes `to` is empty and passes Nifu / dead-end / self-check.
 */
export function isUchifuzume(
  board: Board,
  hands: ShogiHands,
  side: Side,
  to: Square
): boolean {
  const enemy = other(side);
  const fwd = shogiForward(side);
  const checkY = to[1] + fwd;
  if (!isInsideShogi(to[0], checkY)) return false;
  const front = board[checkY]![to[0]];
  if (!front || front.side !== enemy || front.type !== "K") return false;

  const { board: nextBoard } = applyShogiMove(board, hands, side, {
    from: null,
    drop: "P",
    to,
  });
  return !hasEscapeFromPawnDrop(nextBoard, enemy, to);
}

/** All legal board moves from `from` (expanding optional promotion into two moves). */
export function legalBoardMovesFrom(
  board: Board,
  hands: ShogiHands,
  side: Side,
  from: Square
): Move[] {
  const piece = at(board, from);
  if (!piece || piece.side !== side) return [];
  const type = piece.type as ShogiPieceType;
  const out: Move[] = [];

  for (const to of pseudoDestinations(board, from)) {
    const mode = promotionMode(board, side, from, to);
    const tryPromo =
      mode === "forced"
        ? [true]
        : mode === "optional"
          ? [false, true]
          : [false];
    // Legality with respect to own-king safety does not depend on promotion.
    const { board: nextBoard } = applyShogiMove(board, hands, side, {
      from,
      to,
      promote: tryPromo[0],
    });
    if (inCheckShogi(nextBoard, side)) continue;
    for (const promote of tryPromo) {
      out.push(promote ? { from, to, promote: true } : { from, to });
    }
  }
  void type;
  return out;
}

/** All legal drop target squares for `piece` from `side`'s hand. */
export function legalDropTargetsFor(
  board: Board,
  hands: ShogiHands,
  side: Side,
  piece: ShogiHandPieceType
): Square[] {
  if (hands[side][piece] <= 0) return [];
  const targets: Square[] = [];
  for (let x = 0; x < SHOGI_FILES; x++) {
    if (piece === "P" && hasUnpromotedPawnOnFile(board, side, x)) continue;
    for (let y = 0; y < SHOGI_RANKS; y++) {
      if (board[y]![x]) continue;
      if (isDeadDropSquare(side, piece, y)) continue;
      const to: Square = [x, y];
      const { board: nextBoard } = applyShogiMove(board, hands, side, {
        from: null,
        drop: piece,
        to,
      });
      if (inCheckShogi(nextBoard, side)) continue;
      if (piece === "P" && isUchifuzume(board, hands, side, to)) continue;
      targets.push(to);
    }
  }
  return targets;
}

/** All legal moves (board moves + drops) for `side`. */
export function legalShogiMoves(
  board: Board,
  hands: ShogiHands,
  side: Side
): Move[] {
  const out: Move[] = [];
  for (let y = 0; y < SHOGI_RANKS; y++) {
    for (let x = 0; x < SHOGI_FILES; x++) {
      const p = board[y]![x];
      if (p && p.side === side) {
        out.push(...legalBoardMovesFrom(board, hands, side, [x, y]));
      }
    }
  }
  for (const piece of SHOGI_HAND_PIECE_TYPES) {
    if (hands[side][piece] <= 0) continue;
    for (const to of legalDropTargetsFor(board, hands, side, piece)) {
      out.push({ from: null, drop: piece, to });
    }
  }
  return out;
}

/** Fast check whether `side` has at least one legal move. */
export function hasAnyLegalShogiMove(
  board: Board,
  hands: ShogiHands,
  side: Side
): boolean {
  for (let y = 0; y < SHOGI_RANKS; y++) {
    for (let x = 0; x < SHOGI_FILES; x++) {
      const p = board[y]![x];
      if (p && p.side === side) {
        if (legalBoardMovesFrom(board, hands, side, [x, y]).length > 0)
          return true;
      }
    }
  }
  for (const piece of SHOGI_HAND_PIECE_TYPES) {
    if (hands[side][piece] <= 0) continue;
    for (let x = 0; x < SHOGI_FILES; x++) {
      if (piece === "P" && hasUnpromotedPawnOnFile(board, side, x)) continue;
      for (let y = 0; y < SHOGI_RANKS; y++) {
        if (board[y]![x]) continue;
        if (isDeadDropSquare(side, piece, y)) continue;
        const to: Square = [x, y];
        const { board: nextBoard } = applyShogiMove(board, hands, side, {
          from: null,
          drop: piece,
          to,
        });
        if (inCheckShogi(nextBoard, side)) continue;
        if (piece === "P" && isUchifuzume(board, hands, side, to)) continue;
        return true;
      }
    }
  }
  return false;
}

/** Check whether a specific `move` is legal for `side`. */
export function isLegalShogiMove(
  board: Board,
  hands: ShogiHands,
  side: Side,
  move: Move
): boolean {
  if (move.promotion !== undefined) return false;
  const [tx, ty] = move.to;
  if (!isInsideShogi(tx, ty)) return false;

  if (move.from === null || move.drop !== undefined) {
    if (move.from !== null || !move.drop || move.promote) return false;
    if (hands[side][move.drop] <= 0) return false;
    if (board[ty]![tx]) return false;
    if (isDeadDropSquare(side, move.drop, ty)) return false;
    if (move.drop === "P" && hasUnpromotedPawnOnFile(board, side, tx))
      return false;
    const { board: nextBoard } = applyShogiMove(board, hands, side, move);
    if (inCheckShogi(nextBoard, side)) return false;
    if (move.drop === "P" && isUchifuzume(board, hands, side, move.to))
      return false;
    return true;
  }

  const [fx, fy] = move.from;
  if (!isInsideShogi(fx, fy)) return false;
  if (fx === tx && fy === ty) return false;
  const piece = board[fy]![fx];
  if (!piece || piece.side !== side) return false;
  const target = board[ty]![tx];
  if (target && target.side === side) return false;

  const dests = pseudoDestinations(board, move.from);
  if (!dests.some(([dx, dy]) => dx === tx && dy === ty)) return false;

  const mode = promotionMode(board, side, move.from, move.to);
  if (mode === "none" && move.promote) return false;
  if (mode === "forced" && !move.promote) return false;

  const { board: nextBoard } = applyShogiMove(board, hands, side, move);
  return !inCheckShogi(nextBoard, side);
}

/** Validate a Shogi position (for custom SFENs in lessons/puzzles). */
export function shogiPositionProblems(
  board: Board,
  hands: ShogiHands,
  turn: Side
): string[] {
  const problems: string[] = [];
  let rKings = 0;
  let bKings = 0;

  for (let y = 0; y < SHOGI_RANKS; y++) {
    for (let x = 0; x < SHOGI_FILES; x++) {
      const p = board[y]![x];
      if (!p) continue;
      if (p.type === "K") {
        if (p.side === "r") rKings++;
        else bKings++;
      }
      if (mustPromote(p.side, p.type as ShogiPieceType, y)) {
        problems.push(`dead_piece_${p.side}_${p.type}_${x}_${y}`);
      }
    }
  }

  if (rKings !== 1) problems.push("sente_king_count");
  if (bKings !== 1) problems.push("gote_king_count");

  // Nifu check for both sides
  for (const side of ["r", "b"] as const) {
    for (let x = 0; x < SHOGI_FILES; x++) {
      let pawns = 0;
      for (let y = 0; y < SHOGI_RANKS; y++) {
        const p = board[y]![x];
        if (p && p.side === side && p.type === "P") pawns++;
      }
      if (pawns > 1) problems.push(`nifu_${side}_file_${9 - x}`);
    }
    for (const h of SHOGI_HAND_PIECE_TYPES) {
      if (hands[side][h] < 0) problems.push(`negative_hand_${side}_${h}`);
    }
  }

  // Side not to move cannot already be in check.
  if (rKings === 1 && bKings === 1 && inCheckShogi(board, other(turn))) {
    problems.push("opponent_in_check");
  }

  return problems;
}

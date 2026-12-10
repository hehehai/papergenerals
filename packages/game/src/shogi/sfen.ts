/**
 * Shogi SFEN & USI codec and traditional 9a–1i coordinate mapping.
 *
 * Internal coordinates: `x ∈ [0..8]` (left→right from Sente's view: file 9→1),
 * `y ∈ [0..8]` (`y = 0` = Sente's back rank `i` / 九, `y = 8` = Gote's back
 * rank `a` / 一).
 *
 * Side mapping: `"r"` = Sente (先手 / SFEN `b`), `"b"` = Gote (后手 / SFEN `w`).
 */
import {
  type Board,
  emptyBoardOf,
  type Move,
  type Piece,
  SHOGI_HAND_PIECE_TYPES,
  type ShogiPieceType,
  type Side,
  type Square,
} from "../board";
import type { ShogiHand, ShogiHands } from "../game";
import { isShogiHandPiece } from "./symbols";

export const SHOGI_START_SFEN =
  "lnsgkgsnl/1r5b1/ppppppppp/9/9/9/PPPPPPPPP/1B5R1/LNSGKGSNL b - 1";

const RANK_CHARS = "ihgfedcba";
const VALID_BASE = new Set(["K", "R", "B", "G", "S", "N", "L", "P"]);
const VALID_PROMOTED = new Set(["+R", "+B", "+S", "+N", "+L", "+P"]);

export function emptyShogiHand(): ShogiHand {
  return { R: 0, B: 0, G: 0, S: 0, N: 0, L: 0, P: 0 };
}

export function emptyShogiHands(): ShogiHands {
  return { r: emptyShogiHand(), b: emptyShogiHand() };
}

export function cloneShogiHands(hands: ShogiHands): ShogiHands {
  return {
    r: { ...hands.r },
    b: { ...hands.b },
  };
}

/** Internal `[x, y]` → USI square (`"9a"` … `"1i"`). */
export function toUsiSquare([x, y]: Square): string {
  const file = 9 - x;
  const rank = RANK_CHARS[y];
  if (file < 1 || file > 9 || !rank)
    throw new Error(`Invalid shogi square: [${x}, ${y}]`);
  return `${file}${rank}`;
}

/** USI square (`"9a"` … `"1i"`) → internal `[x, y]`, or null if invalid. */
export function fromUsiSquare(sq: string): Square | null {
  if (sq.length !== 2) return null;
  const file = Number(sq[0]);
  const y = RANK_CHARS.indexOf(sq[1]!);
  if (!Number.isInteger(file) || file < 1 || file > 9 || y < 0) return null;
  return [9 - file, y];
}

/** Move → USI move string (`"7g7f"`, `"7g7f+"`, `"P*7f"`). */
export function toUsiMove(move: Move): string {
  const to = toUsiSquare(move.to);
  if (move.from === null || move.drop) {
    if (!move.drop) throw new Error("Drop move missing piece");
    return `${move.drop}*${to}`;
  }
  const from = toUsiSquare(move.from);
  return move.promote ? `${from}${to}+` : `${from}${to}`;
}

/** USI move string → Move, or null if malformed. */
export function fromUsiMove(usi: string): Move | null {
  const s = usi.trim();
  if (s.length === 4 && s[1] === "*") {
    const drop = s[0]!;
    if (!isShogiHandPiece(drop)) return null;
    const to = fromUsiSquare(s.slice(2, 4));
    if (!to) return null;
    return { from: null, drop, to };
  }
  if (s.length === 4 || (s.length === 5 && s[4] === "+")) {
    const from = fromUsiSquare(s.slice(0, 2));
    const to = fromUsiSquare(s.slice(2, 4));
    if (!from || !to) return null;
    const move: Move = { from, to };
    if (s.length === 5) move.promote = true;
    return move;
  }
  return null;
}

export interface ParsedSfen {
  board: Board;
  hands: ShogiHands;
  turn: Side;
  moveNumber: number;
}

/** Parse a 3- or 4-field SFEN string into board, hands, turn, and move number. */
export function parseSfen(sfen: string): ParsedSfen {
  const parts = sfen.trim().split(/\s+/);
  if (parts.length < 3 || parts.length > 4)
    throw new Error(`Invalid SFEN (expected 3 or 4 fields): ${sfen}`);
  const [placement, sideStr, handsStr, moveNumStr] = parts as [
    string,
    string,
    string,
    string | undefined,
  ];
  const rows = placement.split("/");
  if (rows.length !== 9)
    throw new Error(`Invalid SFEN board (expected 9 ranks): ${sfen}`);

  const board = emptyBoardOf(9, 9);
  let nextId = 1;
  for (let i = 0; i < 9; i++) {
    const y = 8 - i;
    const row = rows[i]!;
    let x = 0;
    let promoted = false;
    for (let j = 0; j < row.length; j++) {
      const ch = row[j]!;
      if (ch === "+") {
        if (promoted) throw new Error(`Double '+' in SFEN: ${sfen}`);
        promoted = true;
        continue;
      }
      if (ch >= "1" && ch <= "9") {
        if (promoted) throw new Error(`'+' before digit in SFEN: ${sfen}`);
        x += Number(ch);
        continue;
      }
      const upper = ch.toUpperCase();
      const fullType = promoted ? `+${upper}` : upper;
      promoted = false;
      if (
        !(promoted ? VALID_PROMOTED.has(fullType) : VALID_BASE.has(fullType)) &&
        !VALID_PROMOTED.has(fullType) &&
        !VALID_BASE.has(fullType)
      ) {
        throw new Error(`Unknown SFEN piece '${fullType}': ${sfen}`);
      }
      if (fullType.startsWith("+") && !VALID_PROMOTED.has(fullType)) {
        throw new Error(`Cannot promote '${upper}' in SFEN: ${sfen}`);
      }
      if (!fullType.startsWith("+") && !VALID_BASE.has(fullType)) {
        throw new Error(`Unknown SFEN piece '${upper}': ${sfen}`);
      }
      if (x >= 9) throw new Error(`Rank overflow in SFEN: ${sfen}`);
      const piece: Piece = {
        side: ch === upper ? "r" : "b",
        type: fullType as ShogiPieceType,
        id: nextId++,
      };
      board[y]![x] = piece;
      x++;
    }
    if (promoted) throw new Error(`Trailing '+' in SFEN rank: ${sfen}`);
    if (x !== 9) throw new Error(`Rank width ${x} != 9 in SFEN: ${sfen}`);
  }

  let turn: Side;
  if (sideStr === "b") turn = "r";
  else if (sideStr === "w") turn = "b";
  else throw new Error(`Invalid SFEN turn '${sideStr}': ${sfen}`);

  const hands = emptyShogiHands();
  if (handsStr !== "-") {
    let count = 0;
    for (let i = 0; i < handsStr.length; i++) {
      const ch = handsStr[i]!;
      if (ch >= "0" && ch <= "9") {
        count = count * 10 + Number(ch);
        continue;
      }
      const upper = ch.toUpperCase();
      if (!isShogiHandPiece(upper))
        throw new Error(`Invalid hand piece '${ch}' in SFEN: ${sfen}`);
      const side: Side = ch === upper ? "r" : "b";
      const n = count === 0 ? 1 : count;
      if (count === 1) {
        // Accept even if "1P" was passed, though canonical SFEN omits 1
      }
      hands[side][upper] += n;
      count = 0;
    }
    if (count !== 0) throw new Error(`Trailing count in SFEN hands: ${sfen}`);
  }

  const moveNumber =
    moveNumStr !== undefined ? Number.parseInt(moveNumStr, 10) : 1;
  if (!Number.isInteger(moveNumber) || moveNumber < 1)
    throw new Error(`Invalid SFEN move number '${moveNumStr}': ${sfen}`);

  return { board, hands, turn, moveNumber };
}

/** Serialize board + hands + turn (+ optional moveNumber) to canonical SFEN. */
export function toSfen(
  board: Board,
  hands: ShogiHands,
  turn: Side,
  moveNumber = 1
): string {
  return `${shogiPositionKey(board, hands, turn)} ${moveNumber}`;
}

/**
 * Canonical 3-field SFEN position key (board + turn + hands, no move number).
 * Used for Sennichite (4-fold repetition) detection: two positions are identical
 * iff board, hands, and side to move are all identical.
 */
export function shogiPositionKey(
  board: Board,
  hands: ShogiHands,
  turn: Side
): string {
  const rows: string[] = [];
  for (let y = 8; y >= 0; y--) {
    let row = "";
    let empty = 0;
    for (let x = 0; x < 9; x++) {
      const p = board[y]![x];
      if (!p) {
        empty++;
        continue;
      }
      if (empty) {
        row += String(empty);
        empty = 0;
      }
      row += p.side === "r" ? p.type : p.type.toLowerCase();
    }
    if (empty) row += String(empty);
    rows.push(row);
  }
  const sideStr = turn === "r" ? "b" : "w";
  let handsStr = "";
  for (const p of SHOGI_HAND_PIECE_TYPES) {
    const n = hands.r[p];
    if (n > 0) handsStr += n > 1 ? `${n}${p}` : p;
  }
  for (const p of SHOGI_HAND_PIECE_TYPES) {
    const n = hands.b[p];
    if (n > 0) handsStr += n > 1 ? `${n}${p.toLowerCase()}` : p.toLowerCase();
  }
  if (!handsStr) handsStr = "-";
  return `${rows.join("/")} ${sideStr} ${handsStr}`;
}

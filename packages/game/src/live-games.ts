/**
 * 「正在对局」 (观战 W3): the public list of games being played, shown on the
 * home page with a small 2D board. Rooms write their row (D1 `live_games`,
 * at most every 30 s); `GET /api/live-games` serves the list. This file is
 * the shared shape and the compact board text the thumbnails are drawn
 * from (no rules: the page never loads them for a thumbnail).
 */
import {
  type Board,
  type PieceType,
  SHOGI_HAND_PIECE_TYPES,
  type ShogiHandPieceType,
  type Side,
  type Square,
} from "./board";
import type { AvatarConfig } from "./avatar";
import { variantInfo, type Variant } from "./variant";

/** One player of a listed game (never an id: name and avatar only). */
export interface LiveGamePlayer {
  name: string;
  avatar: AvatarConfig | null;
}

/** One entry of `GET /api/live-games`. */
export interface LiveGame {
  code: string;
  variant: Variant;
  /** "playing": a game on; "ended": over, and a seat is free (「坐下来」). */
  status: "playing" | "ended";
  players: Record<Side, LiveGamePlayer | null>;
  /** The position as `boardText` (when the room last wrote it, ≤ 30 s old). */
  board: string;
  /** The last move as `lastMoveText` ("" none). */
  last: string;
  /** Plies played (半回合). */
  ply: number;
  /** Side to move. */
  turn: Side;
  /** "10+5", null untimed. */
  timeControl: string | null;
  /** Spectators now (the room's count when it last wrote). */
  spectators: number;
  /** 观众席坐满了 (spectators ≥ SPECTATOR_LIMIT). */
  full: boolean;
  /** A seat is free for a spectator (W2 「有空座，可以坐下来」). */
  vacant: boolean;
  /** When this game started (ms). */
  startedAt: number;
}

export interface LiveGamesResponse {
  games: LiveGame[];
  /** Server time of the list (ms). */
  at: number;
}

/** The variants `?variant=` accepts, plus "all". */
export type LiveGamesFilter = Variant | "all";

// ------------------------------------------------------------ board text

const LETTERS = new Set([
  "K",
  "A",
  "B",
  "N",
  "R",
  "C",
  "P",
  "Q",
  "G",
  "S",
  "L",
]);

/**
 * A board as one short line, FEN-like: ranks from the top (the second
 * player's back rank) down, separated by "/"; a piece is its letter (upper
 * case: the first side "r" — 红方 / White / Sente; lower case: "b"); promoted
 * shogi pieces carry a leading "+" (e.g. "+R" / "+r"); runs of empty points
 * are digits.
 */
export function boardText(board: Board): string {
  const rows: string[] = [];
  for (let y = board.length - 1; y >= 0; y--) {
    let row = "";
    let empty = 0;
    for (const piece of board[y]!) {
      if (!piece) {
        empty++;
        continue;
      }
      if (empty) row += String(empty);
      empty = 0;
      row += piece.side === "r" ? piece.type : piece.type.toLowerCase();
    }
    if (empty) row += String(empty);
    rows.push(row);
  }
  return rows.join("/");
}

export interface PlacedPiece {
  side: Side;
  type: PieceType;
  square: Square;
}

/**
 * The pieces of a `boardText` on a board of this variant, or null when the
 * text does not fit it (wrong size, unknown letters — never trust a row).
 */
export function parseBoardText(
  text: string,
  variant: Variant
): PlacedPiece[] | null {
  const { files, ranks, pieceTypes } = variantInfo(variant);
  if (text.length > 240) return null;
  const rows = text.split("/");
  if (rows.length !== ranks) return null;
  const out: PlacedPiece[] = [];
  for (let i = 0; i < ranks; i++) {
    const y = ranks - 1 - i;
    const row = rows[i]!;
    let x = 0;
    let promoted = false;
    for (let j = 0; j < row.length; j++) {
      const ch = row[j]!;
      if (ch === "+") {
        if (promoted) return null;
        promoted = true;
        continue;
      }
      if (ch >= "1" && ch <= "9") {
        if (promoted) return null;
        x += Number(ch);
        continue;
      }
      const upper = ch.toUpperCase();
      const fullType = (promoted ? `+${upper}` : upper) as PieceType;
      promoted = false;
      if (!LETTERS.has(upper) || !pieceTypes.includes(fullType)) return null;
      if (x >= files) return null;
      out.push({
        side: ch === upper ? "r" : "b",
        type: fullType,
        square: [x, y],
      });
      x++;
    }
    if (promoted || x !== files) return null;
  }
  return out;
}

/**
 * A move's squares as 4 digits "x1y1x2y2", or "*Pxy" for a Shogi drop.
 */
export const lastMoveText = (
  from: Square | null,
  to: Square,
  drop?: ShogiHandPieceType
) =>
  from === null && drop
    ? `*${drop}${to[0]}${to[1]}`
    : from
      ? `${from[0]}${from[1]}${to[0]}${to[1]}`
      : "";

/** The squares of `lastMoveText`, or null. */
export function parseLastMove(
  text: string,
  variant: Variant
): { from: Square | null; to: Square; drop?: ShogiHandPieceType } | null {
  const { files, ranks } = variantInfo(variant);
  if (text.startsWith("*") && text.length === 4) {
    const drop = text[1] as ShogiHandPieceType;
    const tx = Number(text[2]);
    const ty = Number(text[3]);
    if (
      !SHOGI_HAND_PIECE_TYPES.includes(drop) ||
      !Number.isInteger(tx) ||
      !Number.isInteger(ty) ||
      tx < 0 ||
      tx >= files ||
      ty < 0 ||
      ty >= ranks
    )
      return null;
    return { from: null, to: [tx, ty], drop };
  }
  if (!/^\d{4}$/.test(text)) return null;
  const [a, b, c, d] = [...text].map(Number) as [
    number,
    number,
    number,
    number,
  ];
  if (a >= files || c >= files || b >= ranks || d >= ranks) return null;
  return { from: [a, b], to: [c, d] };
}

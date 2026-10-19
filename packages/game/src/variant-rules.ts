/**
 * The rules behind each variant. Everything that plays a game — the room
 * server, 人机, replays on the pages — goes through here instead of naming
 * a variant's classes, so adding a variant is adding one entry.
 */
import type { Move, PieceType, Side } from "./board";
import type { MoveRecord, VariantGame } from "./game";
import { DEFAULT_VARIANT, type Variant, type VariantInfo } from "./variant";
import { CHESS_RULES } from "./chess/index";
import { XIANGQI_RULES } from "./xiangqi/index";

export type NotationLocale = "zh" | "en";

export interface VariantRules {
  info: VariantInfo;
  /** A new game from the initial position. */
  newGame(): VariantGame;
  /** A move as written on a page in this language (炮二平五 / C2.5, SAN for chess). */
  moveText(record: MoveRecord, locale: NotationLocale): string;
  /** What a classic piece (no figure) shows: 帅 / 将 … */
  pieceLabel(side: Side, type: PieceType): string;
}

const RULES: Record<Variant, VariantRules> = {
  xiangqi: XIANGQI_RULES,
  chess: CHESS_RULES,
};

/** The rules of a variant (throws for an unknown one). */
export function variantRules(variant: Variant): VariantRules {
  const rules = RULES[variant] as VariantRules | undefined;
  if (!rules) throw new Error(`Unknown variant: ${variant}`);
  return rules;
}

/** A new game of this variant. */
export const createGame = (variant: Variant = DEFAULT_VARIANT): VariantGame =>
  variantRules(variant).newGame();

/** Replay a move list from the initial position; throws on an illegal move. */
export function gameFromMoves(
  variant: Variant,
  moves: readonly Move[]
): VariantGame {
  const game = createGame(variant);
  for (const m of moves) {
    const res = game.play(m, game.turn);
    if (!res.ok)
      throw new Error(`Invalid move list at ply ${game.moves.length}`);
  }
  return game;
}

/** A move as written on a page in this language. */
export const moveText = (
  variant: Variant,
  record: MoveRecord,
  locale: NotationLocale
) => variantRules(variant).moveText(record, locale);

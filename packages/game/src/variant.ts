/**
 * 棋种 (game variants): 中国象棋 `xiangqi` and 国际象棋 `chess`.
 *
 * This file is plain data about each variant (board size, piece types,
 * what a move may carry) so the protocol, the database and the pages can
 * check things without loading the rules. The rules themselves are behind
 * `variantRules(variant)` (variant-rules.ts); how to add a variant is in
 * docs/棋种开发.md.
 */
import type { PieceType, Square } from "./board";
import type { EndReason } from "./game";

/** Every variant, in display order (chess first: the site's default game). */
export const VARIANTS = ["chess", "xiangqi"] as const;
export type Variant = (typeof VARIANTS)[number];

/**
 * The game picked when there is no choice yet: new rooms, the 人机 setup,
 * the workshop, the home page demo, lessons (a choice remembered on the
 * device still wins).
 */
export const DEFAULT_VARIANT: Variant = "chess";

/**
 * Data from before there were variants — room settings, saved 人机 games,
 * stored games, protocol messages of older clients without a `variant` —
 * is xiangqi (the only game then). Never changes.
 */
export const LEGACY_VARIANT: Variant = "xiangqi";

export interface VariantInfo {
  id: Variant;
  /** Board size: files (x = 0 … files - 1) × ranks (y = 0 … ranks - 1). */
  files: number;
  ranks: number;
  /** Pieces stand on line intersections (xiangqi) or inside squares (chess). */
  placement: "intersection" | "square";
  /** The piece types of this game, in display order. */
  pieceTypes: readonly PieceType[];
  /** Moves may carry `promotion` (chess pawns). */
  promotion: boolean;
  /** How a game can end on the board (resign / timeout / agreement / abandon are common to all). */
  endReasons: readonly EndReason[];
  /** No legal move without being in check: xiangqi 困毙 loses, chess stalemate draws. */
  stalemate: "loss" | "draw";
  /**
   * Implemented: rooms and 人机 accept it (the protocol rejects rooms of
   * unplayable variants). Both are playable since phase ④.
   */
  playable: boolean;
}

const VARIANT_INFO: Record<Variant, VariantInfo> = {
  xiangqi: {
    id: "xiangqi",
    files: 9,
    ranks: 10,
    placement: "intersection",
    pieceTypes: ["K", "A", "B", "N", "R", "C", "P"],
    promotion: false,
    endReasons: [
      "checkmate",
      "stalemate",
      "repetition",
      "perpetual_check",
      "move_limit",
    ],
    stalemate: "loss",
    playable: true,
  },
  chess: {
    id: "chess",
    files: 8,
    ranks: 8,
    placement: "square",
    pieceTypes: ["K", "Q", "R", "B", "N", "P"],
    promotion: true,
    endReasons: [
      "checkmate",
      "stalemate",
      "insufficient_material",
      "repetition",
      "fifty_moves",
    ],
    stalemate: "draw",
    playable: true,
  },
};

export const variantInfo = (variant: Variant): VariantInfo =>
  VARIANT_INFO[variant];

export const isVariant = (value: unknown): value is Variant =>
  typeof value === "string" && (VARIANTS as readonly string[]).includes(value);

/**
 * The variant of something that may predate variants (a room's settings, a
 * saved 人机 game, a stored game row): missing or unknown → xiangqi.
 */
export const variantOf = (
  holder: { variant?: unknown } | null | undefined
): Variant => (isVariant(holder?.variant) ? holder.variant : LEGACY_VARIANT);

/** Is the square on this variant's board? */
export const isOnBoard = (variant: Variant, [x, y]: Square) => {
  const { files, ranks } = VARIANT_INFO[variant];
  return (
    Number.isInteger(x) &&
    Number.isInteger(y) &&
    x >= 0 &&
    x < files &&
    y >= 0 &&
    y < ranks
  );
};

/** Largest board of all variants (loose checks before the variant is known). */
export const MAX_FILES = Math.max(
  ...VARIANTS.map((v) => VARIANT_INFO[v].files)
);
export const MAX_RANKS = Math.max(
  ...VARIANTS.map((v) => VARIANT_INFO[v].ranks)
);

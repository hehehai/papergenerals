import type { Side, Variant } from "@papergenerals/game";

/**
 * 「从这个局面和电脑接着下」: the search of the /ai link that starts a game
 * against the computer from `fen` (routes/{-$locale}/ai.tsx), the reader
 * playing `side` (default: the side to move).
 */
export const aiSearch = (variant: Variant, fen: string, side: Side) => ({
  play: variant,
  fen,
  side,
});

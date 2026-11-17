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

/**
 * Which side the reader takes in the 「接着下」 link under an interactive
 * board: after a puzzle or a defence, the side they were playing (a
 * solved win-a-piece puzzle goes on with the winning side, not with the
 * opponent who is to move); in a replay, the side to move.
 */
export const aiSideAfter = (
  kind: "replay" | "puzzle" | "defend",
  solver: Side,
  turn: Side
): Side => (kind === "replay" ? turn : solver);

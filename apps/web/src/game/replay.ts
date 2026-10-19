import {
  createGame,
  DEFAULT_VARIANT,
  type Move,
  piecesOn,
  type Side,
  type Variant,
} from "@papergenerals/game";

/**
 * Rebuild a game of `variant` from moves and track which piece ids were
 * captured (per owner side, in capture order). Stops at the first move
 * that does not replay.
 */
export function replay(
  moves: readonly Move[],
  variant: Variant = DEFAULT_VARIANT
) {
  const game = createGame(variant);
  const lost: Record<Side, number[]> = { r: [], b: [] };
  for (const m of moves) {
    // Pieces that left the board with this move were captured (wherever
    // they stood: works for every variant's capture rules).
    const before = piecesOn(game.board);
    const res = game.play(m, game.turn);
    if (!res.ok) break;
    const after = new Set(piecesOn(game.board).map(({ piece }) => piece.id));
    for (const { piece } of before)
      if (!after.has(piece.id)) lost[piece.side].push(piece.id);
  }
  return { game, lost };
}

export function formatClock(ms: number | null) {
  if (ms === null) return "∞";
  const total = Math.ceil(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

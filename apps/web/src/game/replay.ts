import {
  createGame,
  DEFAULT_VARIANT,
  type Move,
  piecesOn,
  type Side,
  type Variant,
} from "@papergenerals/game";

/**
 * Rebuild a game of `variant` from moves (from the initial position, or
 * from `fen`) and track which piece ids were captured (per owner side, in
 * capture order). Stops at the first move that does not replay.
 */
export function replay(
  moves: readonly Move[],
  variant: Variant = DEFAULT_VARIANT,
  fen?: string
) {
  const game = createGame(variant, fen);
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

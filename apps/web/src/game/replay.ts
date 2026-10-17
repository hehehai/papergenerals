import { type Move, type Side, XiangqiGame } from "@papergenerals/game";

/** Rebuild a game from moves and track which piece ids were captured. */
export function replay(moves: readonly Move[]) {
  const game = new XiangqiGame();
  const lost: Record<Side, number[]> = { r: [], b: [] };
  for (const m of moves) {
    const captured = game.board[m.to[1]]?.[m.to[0]];
    const res = game.play(m, game.turn);
    if (!res.ok) break;
    if (captured) lost[captured.side].push(captured.id);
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

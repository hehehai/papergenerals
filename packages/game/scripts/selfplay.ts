/**
 * Engine strength / speed sanity check (not part of the unit tests: vitest's
 * module runner makes hot loops ~10x slower than plain Node).
 *
 *   pnpm --filter @papergenerals/game selfplay [games=6] [levelA=expert] [levelB=novice]
 */
import { XiangqiGame } from "../src/game";
import {
  ENGINE_LEVELS,
  type EngineLevel,
  EnginePosition,
  EngineSearcher,
  searchBestMove,
} from "../src/engine";

const argv =
  (globalThis as { process?: { argv: string[] } }).process?.argv.slice(2) ?? [];
const games = Number(argv[0] ?? 6);
const a = (argv[1] ?? "expert") as EngineLevel;
const b = (argv[2] ?? "novice") as EngineLevel;

for (const fen of [
  "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w",
  "r1bakab1r/9/1cn3nc1/p1p1p1p1p/9/9/P1P1P1P1P/1CN3NC1/9/R1BAKAB1R w",
]) {
  const res = searchBestMove(
    EnginePosition.fromFen(fen),
    { level: "master", timeMs: 3000, seed: 1, noise: 0 },
    new EngineSearcher()
  );
  console.log(
    `speed: depth ${res.depth}, ${res.nodes} nodes / ${res.timeMs} ms = ${Math.round(res.nodes / res.timeMs)} kN/s (${fen.split(" ")[0]})`
  );
}

const score: Record<string, number> = { [a]: 0, [b]: 0, draw: 0 };
let nodes = 0;
let ms = 0;
for (let g = 0; g < games; g++) {
  const red = g % 2 === 0 ? a : b;
  const black = red === a ? b : a;
  const game = new XiangqiGame();
  const searchers = { r: new EngineSearcher(), b: new EngineSearcher() };
  while (!game.over && game.moves.length < 300) {
    const level = game.turn === "r" ? red : black;
    const res = searchBestMove(
      EnginePosition.fromMoves(game.moves),
      { level, seed: g * 1000 + game.moves.length },
      searchers[game.turn]
    );
    if (level === a) {
      nodes += res.nodes;
      ms += res.timeMs;
    }
    if (!res.move || !game.play(res.move, game.turn).ok)
      throw new Error(
        `engine produced an illegal move at ply ${game.moves.length}`
      );
  }
  const winner =
    !game.over || game.result === "draw"
      ? "draw"
      : game.result === "r"
        ? red
        : black;
  score[winner]!++;
  console.log(
    `game ${g + 1}: 红 ${ENGINE_LEVELS[red].label} vs 黑 ${ENGINE_LEVELS[black].label} → ${winner === "draw" ? "和" : ENGINE_LEVELS[winner as EngineLevel].label + "胜"} (${game.reason ?? "300 plies"}, ${game.moves.length} plies)`
  );
}
console.log(
  `result: ${ENGINE_LEVELS[a].label} ${score[a]} : ${score[b]} ${ENGINE_LEVELS[b].label}, draws ${score.draw}; ${ENGINE_LEVELS[a].label} avg ${Math.round(nodes / Math.max(1, ms))} kN/s`
);

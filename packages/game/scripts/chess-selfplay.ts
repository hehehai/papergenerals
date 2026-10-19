/**
 * Chess engine strength / speed check (not part of the unit tests).
 *
 *   pnpm --filter @papergenerals/game chess-selfplay speed
 *   pnpm --filter @papergenerals/game chess-selfplay random <level> [games=4]
 *   pnpm --filter @papergenerals/game chess-selfplay match <levelA> <levelB> [games=4]
 *
 * `random`: the level against a player choosing uniformly random legal
 * moves; `match`: two levels, alternating colours. Games are played through
 * ChessGame (chess.js) so every engine move is checked by the rules; a game
 * still running after 300 plies counts as a draw.
 */
import { ChessGame } from "../src/chess/game";
import {
  ChessEnginePosition,
  ChessSearcher,
  chessSearchBestMove,
  ENGINE_LEVELS,
  chessToRulesMove,
  type EngineLevel,
} from "../src/engine";

const argv =
  (globalThis as { process?: { argv: string[] } }).process?.argv.slice(2) ?? [];
const mode = argv[0] ?? "speed";

function speed() {
  for (const fen of [
    "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    "r1bq1rk1/pppp1ppp/2n2n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w - - 0 1",
    "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1",
    "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1",
  ]) {
    for (const level of ["expert", "master"] as const) {
      const res = chessSearchBestMove(
        ChessEnginePosition.fromFen(fen),
        { level, seed: 1, noise: 0, book: false },
        new ChessSearcher()
      );
      console.log(
        `speed ${level}: depth ${res.depth}, ${res.nodes} nodes / ${res.timeMs} ms = ${Math.round(res.nodes / Math.max(1, res.timeMs))} kN/s (${fen.split(" ")[0]})`
      );
    }
  }
}

type Player = EngineLevel | "random";

interface Stats {
  moves: number;
  ms: number;
  maxMs: number;
  depth: number;
}

function play(
  white: Player,
  black: Player,
  seed: number,
  stats: Record<string, Stats>
) {
  const game = new ChessGame();
  const searchers = { r: new ChessSearcher(), b: new ChessSearcher() };
  let rnd = seed * 7919 + 1;
  const rand = () => {
    rnd = (rnd * 1103515245 + 12345) & 0x7fffffff;
    return rnd / 0x80000000;
  };
  while (!game.over && game.moves.length < 300) {
    const player = game.turn === "r" ? white : black;
    const pos = ChessEnginePosition.fromMoves(game.moves);
    let move;
    if (player === "random") {
      const all = pos.legalMoves();
      move = chessToRulesMove(all[Math.floor(rand() * all.length)]!);
    } else {
      const t0 = Date.now();
      const res = chessSearchBestMove(
        pos,
        { level: player, seed: seed * 1000 + game.moves.length },
        searchers[game.turn]
      );
      const ms = Date.now() - t0;
      const s = (stats[player] ??= { moves: 0, ms: 0, maxMs: 0, depth: 0 });
      if (!res.book) {
        s.moves++;
        s.ms += ms;
        s.maxMs = Math.max(s.maxMs, ms);
        s.depth += res.depth;
      }
      move = res.move;
    }
    if (!move || !game.play(move, game.turn).ok)
      throw new Error(`illegal engine move at ply ${game.moves.length}`);
  }
  return game;
}

function series(a: Player, b: Player, games: number) {
  const score: Record<string, number> = { [a]: 0, [b]: 0, draw: 0 };
  const stats: Record<string, Stats> = {};
  const reasons: Record<string, number> = {};
  let plies = 0;
  for (let g = 0; g < games; g++) {
    const white = g % 2 === 0 ? a : b;
    const black = white === a ? b : a;
    const t0 = Date.now();
    const game = play(white, black, g + 1, stats);
    const winner =
      !game.over || game.result === "draw"
        ? "draw"
        : game.result === "r"
          ? white
          : black;
    score[winner]!++;
    const reason = game.reason ?? "300 plies";
    reasons[reason] = (reasons[reason] ?? 0) + 1;
    plies += game.moves.length;
    console.log(
      `game ${g + 1}: White ${white} vs Black ${black} → ${winner === "draw" ? "draw" : `${winner} wins`} (${reason}, ${game.moves.length} plies, ${Math.round((Date.now() - t0) / 1000)} s) ${game.moves.map((m) => m.notation).join(" ")}`
    );
  }
  console.log(
    `result: ${a} ${score[a]} : ${score[b]} ${b}, draws ${score.draw}; avg ${Math.round(plies / games)} plies; endings ${JSON.stringify(reasons)}`
  );
  for (const [level, s] of Object.entries(stats))
    console.log(
      `  ${level} (${ENGINE_LEVELS[level as EngineLevel].label}, budget ${ENGINE_LEVELS[level as EngineLevel].timeMs} ms): ${s.moves} searched moves, avg ${Math.round(s.ms / Math.max(1, s.moves))} ms, max ${s.maxMs} ms, avg depth ${(s.depth / Math.max(1, s.moves)).toFixed(1)}`
    );
}

if (mode === "speed") speed();
else if (mode === "random")
  series((argv[1] ?? "novice") as EngineLevel, "random", Number(argv[2] ?? 4));
else if (mode === "match")
  series(
    (argv[1] ?? "normal") as EngineLevel,
    (argv[2] ?? "novice") as EngineLevel,
    Number(argv[3] ?? 4)
  );
else
  console.log(
    "usage: chess-selfplay speed | random <level> [games] | match <a> <b> [games]"
  );

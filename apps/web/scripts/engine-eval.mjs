#!/usr/bin/env node
/**
 * Strong-engine check of a famous game's notes (docs/内容页开发.md §3):
 * every 「好棋 / 坏棋 / 本来可以…」 on a content page is checked with
 * Stockfish (chess) or Pikafish (xiangqi) — not with our own engine, which
 * misjudges unbalanced positions. The engines are not in the repository:
 * download them and point the script at them.
 *
 *   STOCKFISH=/path/to/stockfish node scripts/engine-eval.mjs --game immortal-game --plies 31-40 --time 20
 *   PIKAFISH=/path/to/pikafish  node scripts/engine-eval.mjs --game li-zhiping-vs-lu-qin --plies 20-28
 *   STOCKFISH=… node scripts/engine-eval.mjs --variant chess --fen "<FEN>" --multipv 3 --time 30
 *
 * Options: --game <slug> (reads src/content/games/<variant>/<slug>.ts),
 * --plies a-b (1-based; default all), --time <seconds per position>
 * (default 10), --multipv <n> (default 1), --threads <n> (default 4),
 * --fen / --moves "<uci…>" / --variant for a single position (the start
 * position when --fen is left out), --line to check every move of
 * --moves like a game's (an opening's main line on a content page).
 * Pikafish needs pikafish.nnue next to its binary (or PIKAFISH_NNUE).
 *
 * For each ply: the evaluation before it (side to move: + good for the
 * mover, "M3" mate in 3), the engine's best move, the evaluation after
 * the move played (still from the mover's side) and what the move cost.
 * Scores are in pawns; the page itself never prints them — it says what
 * they mean (「电脑认为白方占优」).
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const web = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};

const XIANGQI_START =
  "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w - - 0 1";
const CHESS_START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** The game's start, moves (UCI / ICCS) and their labels, from its data file. */
function loadGame(slug) {
  for (const variant of ["chess", "xiangqi"]) {
    const file = path.join(web, `src/content/games/${variant}/${slug}.ts`);
    if (!fs.existsSync(file)) continue;
    const text = fs.readFileSync(file, "utf8");
    if (variant === "xiangqi") {
      const moves = /moves:\s*"([^"]+)"/.exec(text)[1].trim().split(/\s+/);
      return { variant, fen: XIANGQI_START, moves, labels: moves };
    }
    const pgn = /pgn:\s*`([^`]+)`/.exec(text)[1];
    const require = createRequire(
      path.join(web, "../../packages/game/package.json")
    );
    const { Chess } = require("chess.js");
    const chess = new Chess();
    chess.loadPgn(pgn, { strict: true });
    const history = chess.history({ verbose: true });
    return {
      variant,
      fen: history[0]?.before ?? CHESS_START,
      moves: history.map((m) => m.from + m.to + (m.promotion ?? "")),
      labels: history.map((m) => m.san),
    };
  }
  throw new Error(`no game ${slug} in src/content/games/`);
}

class Engine {
  constructor(bin, options) {
    this.proc = spawn(bin, [], { cwd: path.dirname(bin) });
    this.buffer = "";
    this.waiters = [];
    this.proc.stdout.on("data", (d) => {
      this.buffer += d;
      let i;
      while ((i = this.buffer.indexOf("\n")) >= 0) {
        const line = this.buffer.slice(0, i).trim();
        this.buffer = this.buffer.slice(i + 1);
        for (const w of [...this.waiters]) w(line);
      }
    });
    this.options = options;
  }
  send(cmd) {
    this.proc.stdin.write(`${cmd}\n`);
  }
  until(test, onLine = () => {}) {
    return new Promise((resolve) => {
      const w = (line) => {
        onLine(line);
        if (test(line)) {
          this.waiters = this.waiters.filter((x) => x !== w);
          resolve(line);
        }
      };
      this.waiters.push(w);
    });
  }
  async init() {
    this.send("uci");
    await this.until((l) => l === "uciok");
    for (const [k, v] of Object.entries(this.options))
      this.send(`setoption name ${k} value ${v}`);
    this.send("isready");
    await this.until((l) => l === "readyok");
  }
  /** Best lines of a position: [{ score: pawns | "M3", pv: [...] }], side to move's view. */
  async analyse(fen, moves, seconds) {
    const lines = new Map();
    this.send(
      `position fen ${fen}${moves.length ? ` moves ${moves.join(" ")}` : ""}`
    );
    this.send(`go movetime ${Math.round(seconds * 1000)}`);
    await this.until(
      (l) => l.startsWith("bestmove"),
      (l) => {
        const m =
          /^info .*?\bmultipv (\d+) .*?\bscore (cp|mate) (-?\d+).*? pv (.+)$/.exec(
            l
          ) ?? /^info .*?\bscore (cp|mate) (-?\d+).*? pv (.+)$/.exec(l);
        if (!m) return;
        const [k, kind, value, pv] =
          m.length === 5 ? m.slice(1) : ["1", ...m.slice(1)];
        lines.set(Number(k), {
          score: kind === "cp" ? Number(value) / 100 : `M${value}`,
          pv: pv.split(" "),
        });
      }
    );
    return [...lines.entries()].sort(([a], [b]) => a - b).map(([, v]) => v);
  }
  quit() {
    this.send("quit");
  }
}

const show = (s) =>
  typeof s === "number" ? (s > 0 ? `+${s.toFixed(2)}` : s.toFixed(2)) : s;
const negate = (s) =>
  typeof s === "number"
    ? -s
    : s.startsWith("M-")
      ? `M${s.slice(2)}`
      : `M-${s.slice(1)}`;
const numeric = (s) =>
  typeof s === "number" ? s : s.startsWith("M-") ? -100 : 100;

const slug = arg("--game");
const game = slug
  ? loadGame(slug)
  : {
      variant: arg("--variant", "chess"),
      fen:
        arg("--fen") ??
        (arg("--variant", "chess") === "xiangqi" ? XIANGQI_START : CHESS_START),
      moves: (arg("--moves", "") || "").split(/\s+/).filter(Boolean),
    };
const line = !slug && args.includes("--line");
if (line) game.labels = game.moves;
const xiangqi = game.variant === "xiangqi";
const bin = xiangqi ? process.env.PIKAFISH : process.env.STOCKFISH;
if (!bin) {
  console.error(
    `set ${xiangqi ? "PIKAFISH" : "STOCKFISH"} to the engine binary`
  );
  process.exit(2);
}
const options = {
  Threads: arg("--threads", "4"),
  Hash: "256",
  MultiPV: arg("--multipv", "1"),
};
if (xiangqi)
  options.EvalFile =
    process.env.PIKAFISH_NNUE ?? path.join(path.dirname(bin), "pikafish.nnue");
const engine = new Engine(bin, options);
await engine.init();
const seconds = Number(arg("--time", "10"));

if (!slug && !line) {
  const lines = await engine.analyse(game.fen, game.moves, seconds);
  lines.forEach((l, i) =>
    console.log(`${i + 1}. ${show(l.score)}  ${l.pv.slice(0, 12).join(" ")}`)
  );
} else {
  const [a, b] = (arg("--plies") ?? `1-${game.moves.length}`)
    .split("-")
    .map(Number);
  console.log(
    `${slug ?? "line"} (${game.variant}), ${seconds}s per position, scores for the side to move`
  );
  for (let ply = a; ply <= Math.min(b, game.moves.length); ply++) {
    const before = game.moves.slice(0, ply - 1);
    const [best] = await engine.analyse(game.fen, before, seconds);
    const [reply] = await engine.analyse(
      game.fen,
      game.moves.slice(0, ply),
      seconds
    );
    // (no reply: the move ended the game)
    const after = reply ? negate(reply.score) : "end";
    const cost =
      best && reply ? (numeric(best.score) - numeric(after)).toFixed(2) : "";
    const n = Math.ceil(ply / 2);
    console.log(
      `${n}${ply % 2 ? "." : "..."} ${game.labels[ply - 1]}  before ${best ? show(best.score) : "-"} best ${best?.pv[0] ?? "-"}  after ${show(after)}  cost ${cost}`
    );
  }
}
engine.quit();

/**
 * Builds the 每日一题 library (docs/内容页开发.md §10):
 *
 *   pnpm --filter web puzzles --chess-csv /path/to/lichess_db_puzzle.csv
 *   pnpm --filter web puzzles --xiangqi
 *   pnpm --filter web puzzles --verify
 *
 * - Chess: the lichess puzzle database (CC0, https://database.lichess.org/#puzzles;
 *   download and decompress it yourself, outside the repository — it is
 *   untrusted input: every field is validated, nothing in it is run). Picks
 *   well-liked, easy puzzles: mateIn1 (★), win a piece in one or two moves
 *   (★★), mateIn2 (★★★).
 * - Xiangqi: no open library, so we make our own — sparse endgame-like
 *   positions from a fixed seed (reproducible), kept when our checks find a
 *   mate in one, a won piece, or a mate in two with exactly one answer.
 *
 * Every puzzle written passes puzzleProblems (src/content/puzzles/check.ts);
 * the tests run the same checks on the files.
 */
import {
  allLegalMoves,
  boardFromFen,
  forcedWins,
  gameFromMoves,
  inCheck,
  materialScores,
  type Move,
} from "@papergenerals/game";
import { createReadStream, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import {
  fenOf,
  positionProblems,
  puzzleProblems,
} from "../src/content/puzzles/check";
import {
  type PuzzleFile,
  type PuzzleLevel,
  readPuzzle,
  type StoredPuzzle,
} from "../src/content/puzzles/types";

const OUT = fileURLToPath(new URL("../src/content/puzzles/", import.meta.url));
const args = process.argv.slice(2);
const arg = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

/** How many puzzles of each level to keep. */
const WANT: Record<PuzzleLevel, number> = { 1: 170, 2: 120, 3: 120 };

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A stable pseudo-random order (FNV-1a of the id with a salt). */
function hash(s: string): number {
  let h = 0x811c9dc5;
  for (const ch of `pg-daily:${s}`) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const uci = (m: Move, chess: boolean) => {
  const files = "abcdefghi";
  const sq = ([x, y]: readonly [number, number]) =>
    `${files[x]}${chess ? y + 1 : y}`;
  return `${sq(m.from!)}${sq(m.to)}${m.promotion ? m.promotion.toLowerCase() : ""}`;
};

function write(file: PuzzleFile) {
  // One puzzle per line: small diffs, easy to read.
  const lines = file.puzzles.map((p) => `    ${JSON.stringify(p)}`);
  const text = `{\n  "variant": ${JSON.stringify(file.variant)},\n  "source": ${JSON.stringify(file.source)},\n  "puzzles": [\n${lines.join(",\n")}\n  ]\n}\n`;
  writeFileSync(`${OUT}${file.variant}.json`, text);
  const count = (l: number) => file.puzzles.filter((p) => p.level === l).length;
  console.log(
    `${file.variant}.json: ${file.puzzles.length} puzzles (★ ${count(1)}, ★★ ${count(2)}, ★★★ ${count(3)}), ${text.length} bytes`
  );
}

/** Puzzles in their daily order: by level, then a fixed shuffle. */
const ordered = (list: StoredPuzzle[]) =>
  list.sort((a, b) => a.level - b.level || hash(a.id) - hash(b.id));

// ------------------------------------------------------------------ chess
const ID = /^[0-9A-Za-z]{5,8}$/;
const FEN = /^[1-8pnbrqkPNBRQK/]+ [wb] (-|[KQkq]{1,4}) (-|[a-h][36]) \d+ \d+$/;
const MOVES = /^([a-h][1-8][a-h][1-8][qrbn]?)( [a-h][1-8][a-h][1-8][qrbn]?)*$/;
const WIN_A_PIECE =
  /\b(hangingPiece|fork|skewer|pin|discoveredAttack|trappedPiece|capturingDefender|doubleCheck)\b/;

interface Candidate {
  ref: string;
  level: PuzzleLevel;
  fen: string;
  moves: string;
  rating: number;
  /** ★★: a hanging piece or a fork (the plainest ways to win a piece) — tried first. */
  plain: boolean;
}

async function chess(csv: string) {
  const candidates: Candidate[] = [];
  const lines = createInterface({ input: createReadStream(csv) });
  let header = true;
  for await (const line of lines) {
    if (header) {
      header = false;
      if (!line.startsWith("PuzzleId,FEN,Moves,Rating,"))
        throw new Error("Not the lichess puzzle CSV");
      continue;
    }
    const f = line.split(",");
    const [ref, fen, moves, rating, , popularity, plays, themes] = f;
    if (!ref || !fen || !moves || !themes) continue;
    if (!ID.test(ref) || !FEN.test(fen) || !MOVES.test(moves)) continue;
    const r = Number(rating);
    const pop = Number(popularity);
    const n = Number(plays);
    if (!(pop >= 90 && n >= 3000)) continue;
    const plies = moves.split(" ").length - 1;
    let level: PuzzleLevel | null = null;
    if (/\bmateIn1\b/.test(themes) && r <= 1100 && plies === 1) level = 1;
    else if (/\bmateIn2\b/.test(themes) && r <= 1500 && plies === 3) level = 3;
    else if (
      !/\bmate/.test(themes) &&
      /\b(oneMove|short)\b/.test(themes) &&
      WIN_A_PIECE.test(themes) &&
      r <= 1200 &&
      (plies === 1 || plies === 3)
    )
      level = 2;
    if (!level) continue;
    // Under-promotions are not for beginners.
    if (/[rbn]( |$)/.test(moves)) continue;
    candidates.push({
      ref,
      level,
      fen,
      moves,
      rating: r,
      plain: /\b(hangingPiece|fork)\b/.test(themes),
    });
  }
  console.log(`chess: ${candidates.length} candidates`);
  candidates.sort(
    (a, b) => Number(b.plain) - Number(a.plain) || hash(a.ref) - hash(b.ref)
  );
  const kept: StoredPuzzle[] = [];
  const have: Record<PuzzleLevel, number> = { 1: 0, 2: 0, 3: 0 };
  const rejected: Record<string, number> = {};
  for (const c of candidates) {
    if (have[c.level] >= WANT[c.level]) continue;
    // The puzzle starts after the opponent's move (the first in the list).
    const [first, ...rest] = c.moves.split(" ");
    let fen: string;
    try {
      const g = gameFromMoves("chess", [toMove(first!)], c.fen);
      fen = fenOf(g);
    } catch {
      continue;
    }
    const stored: StoredPuzzle = {
      id: `c-${c.ref}`,
      level: c.level,
      fen,
      moves: rest.join(" "),
      ref: c.ref,
      rating: c.rating,
    };
    let problems: string[];
    try {
      problems = puzzleProblems(readPuzzle("chess", stored));
    } catch (error) {
      problems = [String(error)];
    }
    if (problems.length) {
      const key = problems[0]!.replace(/-?\d+/g, "#");
      rejected[key] = (rejected[key] ?? 0) + 1;
      continue;
    }
    kept.push(stored);
    have[c.level]++;
  }
  console.log("chess rejected:", rejected);
  write({
    variant: "chess",
    source:
      "lichess.org open puzzle database (CC0), https://database.lichess.org/#puzzles",
    puzzles: ordered(kept),
  });
}

function toMove(s: string): Move {
  const sq = (t: string): [number, number] => [
    t.charCodeAt(0) - 97,
    Number(t[1]) - 1,
  ];
  const m: Move = { from: sq(s.slice(0, 2)), to: sq(s.slice(2, 4)) };
  if (s[4]) m.promotion = s[4].toUpperCase() as Move["promotion"];
  return m;
}

// ---------------------------------------------------------------- xiangqi
type Grid = string[][];
const rnd = mulberry32(20261106);
const pick = <T>(list: readonly T[]): T =>
  list[Math.floor(rnd() * list.length)]!;
const chance = (p: number) => rnd() < p;

/** Points as [x, y] (x: files a–i from Red's left; y: 0 Red's back rank). */
const P = (s: string): [number, number] => [
  "abcdefghi".indexOf(s[0]!),
  Number(s.slice(1)),
];
const ALL_POINTS: [number, number][] = [];
for (let y = 0; y < 10; y++)
  for (let x = 0; x < 9; x++) ALL_POINTS.push([x, y]);

function place(grid: Grid, letter: string, at: [number, number]) {
  if (grid[at[1]]![at[0]]) return false;
  grid[at[1]]![at[0]] = letter;
  return true;
}

function fenOfGrid(grid: Grid): string {
  const rows: string[] = [];
  for (let y = 9; y >= 0; y--) {
    let row = "";
    let empty = 0;
    for (let x = 0; x < 9; x++) {
      const c = grid[y]![x];
      if (!c) {
        empty++;
        continue;
      }
      if (empty) row += empty;
      empty = 0;
      row += c;
    }
    if (empty) row += empty;
    rows.push(row);
  }
  return `${rows.join("/")} w`;
}

/**
 * An endgame-like position, Red to move: Black's pieces stay on their own
 * half (crossed pawns not on Red's back rank), Red's attackers are up the
 * board — no stray pieces in odd corners.
 */
function randomXiangqi(): string {
  const grid: Grid = Array.from({ length: 10 }, () => Array(9).fill(""));
  // Black: king, some of its advisors and elephants at home, a few pieces.
  place(grid, "k", P(pick(["e9", "e9", "e9", "d9", "f9", "e8", "d8", "f8"])));
  const advisors = pick([0, 1, 2, 2]);
  for (let i = 0; i < advisors; i++)
    place(grid, "a", P(pick(["d9", "f9", "e8", "d9", "f9"])));
  const elephants = pick([0, 1, 2, 2]);
  for (let i = 0; i < elephants; i++)
    place(grid, "b", P(pick(["c9", "g9", "e7", "c9", "g9", "a7", "i7"])));
  const blackExtra = pick([0, 1, 1, 2, 2, 3]);
  for (let i = 0; i < blackExtra; i++) {
    const t = pick(["r", "n", "c", "p", "p", "n", "c"]);
    if (t === "p") {
      const at = chance(0.6)
        ? P(pick(["a6", "c6", "e6", "g6", "i6"]))
        : pick(ALL_POINTS.filter(([, y]) => y >= 1 && y <= 4));
      place(grid, "p", at);
    } else place(grid, t, pick(ALL_POINTS.filter(([, y]) => y >= 4)));
  }
  // Red: king, a few defenders at home, two to four attackers up the board.
  place(grid, "K", P(pick(["e0", "e0", "d0", "f0", "e1", "d1", "f1"])));
  const redDef = pick([0, 1, 2, 2, 3]);
  for (let i = 0; i < redDef; i++)
    place(
      grid,
      pick(["A", "B"]),
      P(pick(["d0", "f0", "e1", "c0", "g0", "e2"]))
    );
  // Advisors on elephant points (and the reverse) are thrown out by the checks.
  const attackers = pick([2, 2, 3, 3, 4]);
  for (let i = 0; i < attackers; i++) {
    const t = pick(["R", "N", "C", "P", "R", "N", "C"]);
    if (t === "P")
      place(
        grid,
        "P",
        pick(ALL_POINTS.filter(([x, y]) => y >= 6 && x >= 2 && x <= 6))
      );
    else place(grid, t, pick(ALL_POINTS.filter(([, y]) => y >= 4)));
  }
  return fenOfGrid(grid);
}

/** The grid of a FEN's placement. */
function gridOf(fen: string): Grid {
  const grid: Grid = Array.from({ length: 10 }, () => Array(9).fill(""));
  fen
    .split(" ")[0]!
    .split("/")
    .forEach((row, i) => {
      let x = 0;
      for (const ch of row) {
        if (/\d/.test(ch)) x += Number(ch);
        else grid[9 - i]![x++] = ch;
      }
    });
  return grid;
}

function pieces(fen: string) {
  return fen.split(" ")[0]!.replace(/[0-9/]/g, "").length;
}

/**
 * How much a defender's answer means to a child (lower first): 1 takes an
 * attacker, 2 blocks the check / guards the palace, 3 moves the king,
 * 4 anything else (a pawn push far away: 「对方怎么会走这步？」).
 */
function replyKind(after: string, r: Move): number {
  const { board } = boardFromFen(after);
  if (board[r.to[1]]![r.to[0]]) return 1;
  const piece = board[r.from![1]]![r.from![0]]!;
  if (piece.type === "K") return 3;
  if (inCheck(board, "b")) return 2;
  // Not in check: a move into the palace, or next to the king, guards it.
  const [x, y] = r.to;
  const palace = x >= 3 && x <= 5 && y >= 7;
  let near = false;
  for (let yy = 7; yy <= 9; yy++)
    for (let xx = 3; xx <= 5; xx++) {
      const k = board[yy]![xx];
      if (k?.side === "b" && k.type === "K")
        near = Math.abs(xx - x) <= 1 && Math.abs(yy - y) <= 1;
    }
  return palace || near ? 2 : 4;
}

/**
 * The answer the defender plays: one after which the mate is unique, the
 * most meaningful kind there is (replyKind); none of kind 4 only.
 */
function defence(fen: string, first: Move): Move[] | null {
  const after = fenOf(gameFromMoves("xiangqi", [first], fen));
  const replies = allMoves(after);
  const good: { line: Move[]; kind: number }[] = [];
  for (const r of replies) {
    const fen2 = fenOf(gameFromMoves("xiangqi", [r], after));
    const mates = forcedWins("xiangqi", fen2, 1);
    if (mates.length === 1)
      good.push({ line: [first, r, mates[0]!], kind: replyKind(after, r) });
  }
  if (!good.length || good.length < replies.length / 2) return null;
  const best = Math.min(...good.map((g) => g.kind));
  if (best === 4) return null;
  return pick(good.filter((g) => g.kind === best)).line;
}

function allMoves(fen: string): Move[] {
  const { board, turn } = boardFromFen(fen);
  return allLegalMoves(board, turn);
}

/** The defender's best answer by the material search, then the solver's best. */
function pieceLine(fen: string, first: Move): Move[] | null {
  const after = fenOf(gameFromMoves("xiangqi", [first], fen));
  const { moves } = materialScores("xiangqi", after, 2);
  // Defender's best answer = the one with the highest score for the defender.
  const reply = moves[0]?.move;
  if (!reply) return null;
  const fen2 = fenOf(gameFromMoves("xiangqi", [reply], after));
  const next = materialScores("xiangqi", fen2, 1).moves[0]?.move;
  return next ? [first, reply, next] : null;
}

function passes(fen: string, level: PuzzleLevel, solution: Move[]) {
  const moves = solution.map((m) => uci(m, false)).join(" ");
  const p = readPuzzle("xiangqi", { id: "probe", level, fen, moves });
  try {
    return puzzleProblems(p).length === 0;
  } catch {
    return false;
  }
}

/**
 * The puzzle without the pieces it doesn't need: each piece but the kings
 * is taken away in turn, and stays away when the puzzle still holds with
 * the same first move (mate in two: its answer is chosen again).
 */
function declutter(
  fen: string,
  level: PuzzleLevel,
  solution: Move[]
): { fen: string; solution: Move[] } {
  let cur = { fen, solution };
  for (let changed = true; changed;) {
    changed = false;
    const grid = gridOf(cur.fen);
    for (const [x, y] of ALL_POINTS) {
      const c = grid[y]![x];
      if (!c || c === "k" || c === "K") continue;
      grid[y]![x] = "";
      const next = fenOfGrid(grid);
      grid[y]![x] = c;
      if (positionProblems("xiangqi", next).length) continue;
      if (inCheck(boardFromFen(next).board, "r")) continue;
      let sol: Move[] | null = cur.solution;
      if (level === 3) {
        const first = cur.solution[0]!;
        const m1 = forcedWins("xiangqi", next, 1);
        const m2 = m1.length ? [] : forcedWins("xiangqi", next, 2);
        sol =
          m2.length === 1 && uci(m2[0]!, false) === uci(first, false)
            ? defence(next, first)
            : null;
      }
      if (sol && passes(next, level, sol)) {
        cur = { fen: next, solution: sol };
        changed = true;
        break;
      }
    }
  }
  return cur;
}

function xiangqi() {
  const kept: StoredPuzzle[] = [];
  const have: Record<PuzzleLevel, number> = { 1: 0, 2: 0, 3: 0 };
  const seen = new Set<string>();
  let tries = 0;
  const started = Date.now();
  while (
    (have[1] < WANT[1] || have[2] < WANT[2] || have[3] < WANT[3]) &&
    tries < Number(arg("--tries") ?? 2_000_000)
  ) {
    tries++;
    const fen = randomXiangqi();
    if (seen.has(fen)) continue;
    seen.add(fen);
    if (positionProblems("xiangqi", fen).length) continue;
    // Red not in check: the puzzle is about attacking.
    if (inCheck(boardFromFen(fen).board, "r")) continue;
    const n = pieces(fen);
    if (n > 12) continue;
    const mates1 = forcedWins("xiangqi", fen, 1);
    let solution: Move[] | null = null;
    let level: PuzzleLevel | null = null;
    if (mates1.length === 1 && have[1] < WANT[1]) {
      solution = [mates1[0]!];
      level = 1;
    } else if (!mates1.length) {
      if (have[3] < WANT[3]) {
        const mates2 = forcedWins("xiangqi", fen, 2);
        if (mates2.length === 1) {
          solution = defence(fen, mates2[0]!);
          level = 3;
        } else if (mates2.length) continue;
      }
      if (!solution && have[2] < WANT[2]) {
        const { now, moves } = materialScores("xiangqi", fen, 3);
        const [best, second] = moves;
        if (
          best &&
          best.score - now >= 3 &&
          (!second || second.score <= Math.min(best.score - 2, now))
        ) {
          // One move (take a piece) or two (attack two, take one); the
          // checks want the last move to take something.
          const { board } = boardFromFen(fen);
          solution = board[best.move.to[1]]![best.move.to[0]]
            ? [best.move]
            : pieceLine(fen, best.move);
          level = 2;
        }
      }
    }
    if (!solution || !level) continue;
    if (!passes(fen, level, solution)) continue;
    // Take away every piece the puzzle doesn't need.
    const clean = declutter(fen, level, solution);
    if (kept.some((k) => k.fen === clean.fen)) continue;
    kept.push({
      // From the position: the same puzzle keeps its id when the library is
      // made again (records on people's devices hold ids).
      id: `x-${hash(clean.fen).toString(16).padStart(8, "0")}`,
      level,
      fen: clean.fen,
      moves: clean.solution.map((m) => uci(m, false)).join(" "),
    });
    have[level]++;
    if (kept.length % 20 === 0)
      console.log(
        `xiangqi: ${kept.length} kept after ${tries} tries (${Math.round((Date.now() - started) / 1000)} s)`,
        have
      );
  }
  write({
    variant: "xiangqi",
    source: "Paper Generals (generated and checked by our rules engine)",
    puzzles: ordered(kept),
  });
}

// ----------------------------------------------------------------- verify
function verify() {
  let bad = 0;
  for (const variant of ["chess", "xiangqi"] as const) {
    const file = JSON.parse(
      readFileSync(`${OUT}${variant}.json`, "utf8")
    ) as PuzzleFile;
    for (const s of file.puzzles) {
      const problems = puzzleProblems(readPuzzle(variant, s));
      if (problems.length) {
        bad++;
        console.log(`${s.id}: ${problems.join(", ")}`);
      }
    }
    console.log(`${variant}: ${file.puzzles.length} checked`);
  }
  if (bad) process.exit(1);
}

const csv = arg("--chess-csv");
if (csv) await chess(csv);
if (args.includes("--xiangqi")) xiangqi();
if (args.includes("--verify")) verify();
if (!csv && !args.includes("--xiangqi") && !args.includes("--verify"))
  console.log(
    "usage: puzzles.ts [--chess-csv <lichess_db_puzzle.csv>] [--xiangqi] [--verify]"
  );

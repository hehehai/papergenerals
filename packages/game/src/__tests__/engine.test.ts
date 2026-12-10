import { describe, expect, it } from "vite-plus/test";
import {
  allLegalMoves,
  applyMove,
  type Board,
  emptyBoard,
  hasAnyLegalMove,
  inCheck,
  initialBoard,
  type Move,
  other,
  type PieceType,
  positionKey,
  type Side,
} from "../rules";
import { XiangqiGame } from "../game";
import {
  BOOK_LINES,
  ENGINE_MATE_BOUND,
  EnginePosition,
  EngineSearcher,
  enginePerft,
  fromRulesMove,
  openingBook,
  parseIccs,
  searchBestMove,
  toRulesMove,
} from "../engine";

const key = (m: Move) => `${m.from![0]}${m.from![1]}${m.to[0]}${m.to[1]}`;

function place(pieces: [number, number, Side, PieceType][]): Board {
  const b = emptyBoard();
  pieces.forEach(([x, y, side, type], id) => (b[y]![x] = { side, type, id }));
  return b;
}

function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x80000000;
  };
}

function boardFromFen(fen: string): Board {
  const b = emptyBoard();
  let id = 0;
  fen
    .split(" ")[0]!
    .split("/")
    .forEach((row, i) => {
      let x = 0;
      for (const ch of row) {
        if (/\d/.test(ch)) x += Number(ch);
        else {
          const side: Side = ch === ch.toUpperCase() ? "r" : "b";
          b[9 - i]![x++] = {
            side,
            type: ch.toUpperCase() as PieceType,
            id: id++,
          };
        }
      }
    });
  return b;
}

/** Brute force with rules.ts: can `side` force mate within `n` of its moves? */
function forcedMate(board: Board, side: Side, n: number): boolean {
  for (const m of allLegalMoves(board, side)) {
    const after = applyMove(board, m).board;
    const replies = allLegalMoves(after, other(side));
    if (!replies.length) return true;
    if (
      n > 1 &&
      replies.every((r) => forcedMate(applyMove(after, r).board, side, n - 1))
    )
      return true;
  }
  return false;
}

describe("engine board", () => {
  it("matches known perft counts from the start position", () => {
    const pos = EnginePosition.initial();
    expect(enginePerft(pos, 1)).toBe(44);
    expect(enginePerft(pos, 2)).toBe(1920);
    expect(enginePerft(pos, 3)).toBe(79666);
    expect(enginePerft(pos, 4)).toBe(3290240);
    expect(pos.toFen()).toBe(positionKey(initialBoard(), "r"));
    // depth 4 walks ~3.3M positions (~3.5 s alone); `pnpm -r test` runs packages
    // in parallel, so the default 5 s timeout was flaky.
  }, 30_000);

  it("agrees with rules.ts on 200 random positions", () => {
    const rand = rng(7);
    let checked = 0;
    let game = 0;
    while (checked < 200) {
      game++;
      let board = initialBoard();
      let side: Side = "r";
      const pos = EnginePosition.initial();
      const plies = 20 + Math.floor(rand() * 140);
      for (let ply = 0; ply < plies; ply++) {
        const ref = allLegalMoves(board, side);
        if (ply % 7 === game % 7 || ref.length === 0) {
          const mine = pos.legalMoves().map(toRulesMove);
          expect(new Set(mine.map(key)), positionKey(board, side)).toEqual(
            new Set(ref.map(key))
          );
          expect(pos.checked).toBe(inCheck(board, side));
          expect(pos.toFen()).toBe(positionKey(board, side));
          // Incremental key / sums equal a fresh build of the same position.
          const fresh = EnginePosition.fromFen(pos.toFen());
          expect([
            fresh.keyLo,
            fresh.keyHi,
            fresh.mg,
            fresh.eg,
            fresh.phase,
          ]).toEqual([pos.keyLo, pos.keyHi, pos.mg, pos.eg, pos.phase]);
          checked++;
        }
        if (!ref.length) break;
        // Prefer captures now and then so games reach sparse endgames.
        const caps = ref.filter((m) => board[m.to[1]]![m.to[0]]);
        const pool = caps.length && rand() < 0.4 ? caps : ref;
        const m = pool[Math.floor(rand() * pool.length)]!;
        expect(pos.make(fromRulesMove(m))).toBe(true);
        board = applyMove(board, m).board;
        side = other(side);
      }
    }
  });

  it("undoes moves exactly", () => {
    const pos = EnginePosition.initial();
    const before = pos.toFen();
    const k = [pos.keyLo, pos.keyHi, pos.mg, pos.eg];
    for (const m of pos.legalMoves()) {
      pos.make(m);
      for (const r of pos.legalMoves()) {
        pos.make(r);
        pos.unmake();
      }
      pos.unmake();
    }
    expect(pos.toFen()).toBe(before);
    expect([pos.keyLo, pos.keyHi, pos.mg, pos.eg]).toEqual(k);
  });

  it("detects a perpetual check cycle", () => {
    // Red rook checks back and forth; black king shuffles.
    const pos = EnginePosition.fromBoard(
      place([
        [3, 0, "r", "K"],
        [4, 9, "b", "K"],
        [0, 9, "r", "R"],
        [8, 5, "b", "R"],
      ]),
      "b"
    );
    const play = (fx: number, fy: number, tx: number, ty: number) =>
      expect(pos.make(fromRulesMove({ from: [fx, fy], to: [tx, ty] }))).toBe(
        true
      );
    play(4, 9, 4, 8); // K steps out of check
    play(0, 9, 0, 8); // R checks
    play(4, 8, 4, 9);
    play(0, 8, 0, 9); // check again → same position as the start, black to move
    // Black (to move) faces the perpetual checker: black "wins" the cycle.
    expect(pos.repetition()).toBe(2);
  });
});

describe("engine search", () => {
  it("finds mate in 1", () => {
    const board = place([
      [4, 0, "r", "K"],
      [3, 9, "b", "K"],
      [0, 8, "r", "R"],
      [8, 7, "r", "R"],
      [0, 5, "b", "P"],
    ]);
    const res = searchBestMove(
      EnginePosition.fromBoard(board, "r"),
      {
        depth: 3,
        seed: 1,
      },
      new EngineSearcher(16)
    );
    expect(res.mateIn).toBe(1);
    const g = new XiangqiGame();
    g.board = board;
    expect(g.play(res.move!, "r").ok).toBe(true);
    expect(g.reason).toBe("checkmate");
  });

  it.each([
    ["卧槽马 + 车", "2baka3/9/9/3N5/9/9/4p3R/9/9/5K3 w"],
    ["双车", "3aka3/9/3Rb4/9/p8/9/3R5/9/9/5K3 w"],
  ])("finds mate in 2 (%s)", (_name, fen) => {
    const board = boardFromFen(fen);
    // Independent proof with rules.ts: no mate in one, forced mate in two.
    expect(forcedMate(board, "r", 1)).toBe(false);
    expect(forcedMate(board, "r", 2)).toBe(true);
    const res = searchBestMove(
      EnginePosition.fromFen(fen),
      {
        depth: 5,
        seed: 1,
      },
      new EngineSearcher(16)
    );
    expect(res.mateIn).toBe(2);
    // The chosen move really forces mate next move.
    const after = applyMove(board, res.move!).board;
    const replies = allLegalMoves(after, "b");
    expect(replies.length).toBeGreaterThan(0);
    for (const r of replies) {
      const b2 = applyMove(after, r).board;
      expect(
        allLegalMoves(b2, "r").some(
          (m) => !hasAnyLegalMove(applyMove(b2, m).board, "b")
        )
      ).toBe(true);
    }
  });

  it("captures a hanging rook", () => {
    const board = place([
      [4, 0, "r", "K"],
      [3, 0, "r", "A"],
      [4, 1, "r", "A"],
      [2, 2, "r", "N"],
      [8, 3, "r", "P"],
      [4, 9, "b", "K"],
      [3, 9, "b", "A"],
      [4, 8, "b", "A"],
      [3, 4, "b", "R"],
      [0, 6, "b", "P"],
    ]);
    const res = searchBestMove(
      EnginePosition.fromBoard(board, "r"),
      {
        depth: 4,
        seed: 3,
      },
      new EngineSearcher(16)
    );
    expect(key(res.move!)).toBe("2234");
    // Before: down a rook; after: a horse and a pawn up.
    expect(EnginePosition.fromBoard(board, "r").evaluate()).toBeLessThan(-300);
    expect(res.score).toBeGreaterThan(300);
  });

  it("does not leave its rook en prise", () => {
    const board = place([
      [4, 0, "r", "K"],
      [3, 0, "r", "A"],
      [4, 1, "r", "A"],
      [2, 5, "r", "R"],
      [8, 3, "r", "P"],
      [4, 9, "b", "K"],
      [3, 9, "b", "A"],
      [4, 8, "b", "A"],
      [3, 7, "b", "N"],
      [0, 6, "b", "P"],
      [6, 6, "b", "P"],
    ]);
    for (const level of ["novice", "normal"] as const) {
      const res = searchBestMove(
        EnginePosition.fromBoard(board, "r"),
        {
          level,
          depth: level === "novice" ? 1 : 4,
          seed: 5,
        },
        new EngineSearcher(16)
      );
      const after = applyMove(board, res.move!).board;
      let rook: [number, number] | null = null;
      for (let y = 0; y < 10; y++)
        for (let x = 0; x < 9; x++)
          if (after[y]![x]?.type === "R" && after[y]![x]?.side === "r")
            rook = [x, y];
      expect(rook).not.toBeNull();
      const hits = allLegalMoves(after, "b").filter(
        (m) => m.to[0] === rook![0] && m.to[1] === rook![1]
      );
      expect(hits, level).toEqual([]);
    }
  });

  it("is deterministic under a fixed seed", () => {
    const pos = EnginePosition.fromMoves([
      { from: [7, 2], to: [4, 2] },
      { from: [7, 9], to: [6, 7] },
    ]);
    for (const level of ["novice", "normal", "expert"] as const) {
      const opts = {
        level,
        nodes: 40_000,
        depth: level === "novice" ? 2 : 6,
        seed: 42,
        book: false,
      };
      const a = searchBestMove(pos, opts, new EngineSearcher(16));
      const b = searchBestMove(pos, opts, new EngineSearcher(16));
      expect(key(a.move!)).toBe(key(b.move!));
      expect(a.score).toBe(b.score);
      expect(a.nodes).toBe(b.nodes);
      expect(a.nodes).toBeGreaterThan(0);
    }
  });

  it("has a legal opening book that varies with the seed", () => {
    const book = openingBook();
    let lines = 0;
    for (const line of BOOK_LINES) {
      const game = new XiangqiGame();
      for (const iccs of line.split(" "))
        expect(
          game.play(toRulesMove(parseIccs(iccs)), game.turn).ok,
          line
        ).toBe(true);
      lines++;
    }
    expect(lines).toBeGreaterThan(5);
    expect(book.get(EnginePosition.initial().toFen())!.length).toBe(
      BOOK_LINES.length
    );
    const first = new Set<string>();
    for (let seed = 0; seed < 30; seed++) {
      const res = searchBestMove(EnginePosition.initial(), {
        level: "expert",
        seed,
      });
      expect(res.book).toBe(true);
      first.add(key(res.move!));
    }
    expect(first.size).toBeGreaterThan(3);
  });

  it("plays a 60-ply self-play game without illegal moves", () => {
    const game = new XiangqiGame();
    const searcher = new EngineSearcher(16);
    let seed = 11;
    while (!game.over && game.moves.length < 60) {
      const pos = EnginePosition.fromMoves(game.moves);
      const level = game.turn === "r" ? "normal" : "novice";
      const res = searchBestMove(
        pos,
        { level, depth: level === "novice" ? 2 : 3, seed: seed++ },
        searcher
      );
      expect(res.move).not.toBeNull();
      expect(game.play(res.move!, game.turn).ok).toBe(true);
    }
    expect(game.moves.length === 60 || game.over).toBe(true);
  });

  it("reports no move when already mated", () => {
    const board = place([
      [4, 0, "r", "K"],
      [3, 9, "b", "K"],
      [0, 8, "r", "R"],
      [8, 9, "r", "R"],
    ]);
    const res = searchBestMove(EnginePosition.fromBoard(board, "b"), {
      depth: 2,
    });
    expect(res.move).toBeNull();
    expect(res.score).toBeLessThan(-ENGINE_MATE_BOUND);
  });
});

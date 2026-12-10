/**
 * The chess engine: its own 0x88 move generator (perft, against chess.js),
 * make / unmake, and the search (tactics, levels, book).
 */
import { Chess } from "chess.js";
import { describe, expect, it } from "vite-plus/test";
import type { Move } from "../board";
import { ChessGame } from "../chess/game";
import { squareName, squareOf } from "../chess/squares";
import {
  CHESS_BOOK_LINES,
  ChessEnginePosition,
  chessOpeningBook,
  chessPerft,
  ChessSearcher,
  chessSearchBestMove,
  ENGINE_LEVEL_ORDER,
  ENGINE_LEVELS,
  ENGINE_MATE_BOUND,
  engineSearch,
  parseUci,
  uciOf,
} from "../engine";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
const KIWIPETE =
  "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1";

/** Standard perft positions (chessprogramming.org "Perft Results"). */
const PERFT: [name: string, fen: string, counts: number[]][] = [
  ["initial position", START, [20, 400, 8902, 197281]],
  ["Kiwipete (castling, en passant, promotions)", KIWIPETE, [48, 2039, 97862]],
  [
    "position 3 (en passant, checks, rook endgame)",
    "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1",
    [14, 191, 2812, 43238],
  ],
  [
    "position 4 (promotions, castling into check)",
    "r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1",
    [6, 264, 9467],
  ],
  [
    "position 4 mirrored",
    "r2q1rk1/pP1p2pp/Q4n2/bbp1p3/Np6/1B3NBn/pPPP1PPP/R3K2R b KQ - 0 1",
    [6, 264, 9467],
  ],
  [
    "position 5 (promotion with capture, discovered checks)",
    "rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8",
    [44, 1486, 62379],
  ],
];

function mulberry(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const uciOfMove = (m: Move) =>
  `${squareName(m.from!)}${squareName(m.to)}${m.promotion?.toLowerCase() ?? ""}`;

/** Play `res.move` on a ChessGame built from the FEN. */
function playOn(game: ChessGame, move: Move | null) {
  expect(move).not.toBeNull();
  const res = game.play(move!, game.turn);
  expect(res.ok).toBe(true);
  return res;
}

function search(fen: string, depth: number) {
  return chessSearchBestMove(
    ChessEnginePosition.fromFen(fen),
    { depth, seed: 1, noise: 0, book: false },
    new ChessSearcher(16)
  );
}

describe("chess move generator", () => {
  for (const [name, fen, counts] of PERFT)
    it(`perft: ${name}`, () => {
      const pos = ChessEnginePosition.fromFen(fen);
      const key = [pos.keyLo, pos.keyHi, pos.mg, pos.eg, pos.toFen()];
      counts.forEach((expected, i) => {
        expect(chessPerft(pos, i + 1), `depth ${i + 1}`).toBe(expected);
      });
      expect([pos.keyLo, pos.keyHi, pos.mg, pos.eg, pos.toFen()]).toEqual(key);
    }, 60_000);

  it("generates exactly chess.js's legal moves in random games", () => {
    let positions = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const rand = mulberry(seed);
      const ref = new Chess();
      const pos = ChessEnginePosition.initial();
      for (let ply = 0; ply < 160 && !ref.isGameOver(); ply++) {
        const mine = pos.legalMoves().map(uciOf).sort();
        const theirs = ref
          .moves({ verbose: true })
          .map((m) => m.lan)
          .sort();
        expect(mine).toEqual(theirs);
        expect(pos.checked).toBe(ref.inCheck());
        // The incremental key and sums equal a fresh position's.
        const fresh = ChessEnginePosition.fromFen(
          `${pos.toFen()} ${pos.quiet[pos.ply]}`
        );
        expect([pos.keyLo, pos.keyHi, pos.mg, pos.eg, pos.phase]).toEqual([
          fresh.keyLo,
          fresh.keyHi,
          fresh.mg,
          fresh.eg,
          fresh.phase,
        ]);
        expect(Array.from(pos.counts)).toEqual(Array.from(fresh.counts));
        positions++;
        const all = ref.moves({ verbose: true });
        const special = all.filter(
          (m) =>
            m.isPromotion() ||
            m.isEnPassant() ||
            m.isKingsideCastle() ||
            m.isQueensideCastle()
        );
        const m =
          special.length && rand() < 0.5
            ? special[Math.floor(rand() * special.length)]!
            : all[Math.floor(rand() * all.length)]!;
        ref.move(m);
        expect(pos.make(parseUci(pos, m.lan))).toBe(true);
      }
    }
    expect(positions).toBeGreaterThan(1000);
  }, 60_000);

  it("undoes moves exactly", () => {
    const pos = ChessEnginePosition.fromFen(KIWIPETE);
    const before = pos.clone();
    for (const m of pos.legalMoves()) {
      expect(pos.make(m)).toBe(true);
      pos.unmake();
      expect(Array.from(pos.board)).toEqual(Array.from(before.board));
      expect([pos.keyLo, pos.keyHi, pos.mg, pos.eg, pos.phase]).toEqual([
        before.keyLo,
        before.keyHi,
        before.mg,
        before.eg,
        before.phase,
      ]);
      expect([pos.castling, pos.ep, pos.side, pos.ply]).toEqual([
        before.castling,
        before.ep,
        before.side,
        before.ply,
      ]);
      expect(Array.from(pos.kings)).toEqual(Array.from(before.kings));
      expect(Array.from(pos.counts)).toEqual(Array.from(before.counts));
    }
  });

  it("keeps an en passant square only when a pawn can take", () => {
    const pos = ChessEnginePosition.initial();
    pos.make(parseUci(pos, "e2e4"));
    expect(pos.toFen()).toBe(
      "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq -"
    );
    const ep = ChessEnginePosition.fromFen(
      "rnbqkbnr/ppp1pppp/8/8/3p4/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
    );
    ep.make(parseUci(ep, "e2e4"));
    expect(ep.toFen().endsWith(" b KQkq e3")).toBe(true);
    expect(ep.legalMoves().map(uciOf)).toContain("d4e3");
  });

  it("replays a move list like ChessGame (castling both ways)", () => {
    const game = new ChessGame();
    const line =
      "e2e4 d7d5 e4d5 g8f6 g1f3 f6d5 f1c4 c8e6 e1g1 b8c6 d2d4 d8d7 f1e1 e8c8";
    for (const uci of line.split(" ")) {
      const m: Move = {
        from: squareOf(uci.slice(0, 2)),
        to: squareOf(uci.slice(2)),
      };
      expect(game.play(m, game.turn).ok).toBe(true);
    }
    const pos = ChessEnginePosition.fromMoves(game.moves);
    expect(`${pos.toFen()}`).toBe(game.fen.split(" ").slice(0, 4).join(" "));
    expect(() =>
      ChessEnginePosition.fromMoves([{ from: [4, 1], to: [4, 4] }])
    ).toThrow();
  });
});

describe("chess engine search", () => {
  it("finds mates in one", () => {
    const cases: [string, string[]][] = [
      ["6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1", ["d1d8"]],
      [
        "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 2 3",
        ["f3f7"],
      ],
      ["3k4/1r6/8/8/8/8/5PPP/6K1 b - - 0 1", ["b7b1"]],
      // Promotion with mate (a rook mates too).
      ["k7/7P/1K6/8/8/8/8/8 w - - 0 1", ["h7h8q", "h7h8r"]],
    ];
    for (const [fen, best] of cases) {
      const res = search(fen, 3);
      expect(best, fen).toContain(uciOfMove(res.move!));
      expect(res.mateIn, fen).toBe(1);
      const game = new ChessGame(fen);
      playOn(game, res.move);
      expect(game.reason).toBe("checkmate");
    }
  });

  it("finds a mate in two (Qd8+ Bxd8 Re8#)", () => {
    const fen = "r1b2k1r/ppp1bppp/8/1B1Q4/5q2/2P5/PPP2PPP/R3R1K1 w - - 1 1";
    const res = search(fen, 5);
    expect(res.mateIn).toBe(2);
    expect(res.score).toBeGreaterThanOrEqual(ENGINE_MATE_BOUND);
    expect(uciOfMove(res.move!)).toBe("d5d8");
    // Play it out: any defence, then mate.
    const game = new ChessGame(fen);
    const pos = ChessEnginePosition.fromFen(fen);
    for (let i = 0; i < 3 && !game.over; i++) {
      const r = chessSearchBestMove(
        pos,
        { depth: 5, seed: 1, noise: 0, book: false },
        new ChessSearcher(16)
      );
      playOn(game, r.move);
      pos.make(pos.findMove(r.move!));
    }
    expect([game.result, game.reason]).toEqual(["r", "checkmate"]);
  });

  it("wins material: a knight fork, a hanging queen", () => {
    expect(uciOfMove(search("3q3k/8/8/4N3/8/8/8/4K3 w - - 0 1", 4).move!)).toBe(
      "e5f7"
    );
    expect(
      uciOfMove(search("4k3/8/8/3q4/8/8/3R4/4K3 w - - 0 1", 3).move!)
    ).toBe("d2d5");
    // Black: take the free rook with the bishop.
    expect(uciOfMove(search("4k3/8/2b5/8/8/8/6R1/K7 b - - 0 1", 3).move!)).toBe(
      "c6g2"
    );
  });

  it("promotes to a queen, and does not stalemate a lost king", () => {
    const promo = search("8/4P1k1/8/8/8/8/8/4K3 w - - 0 1", 4);
    expect(promo.move).toMatchObject({
      from: [4, 6],
      to: [4, 7],
      promotion: "Q",
    });
    // Black king h8 has no square: a careless move stalemates.
    const fen = "7k/8/6Q1/8/8/8/8/K7 w - - 0 1";
    const res = search(fen, 5);
    const game = new ChessGame(fen);
    playOn(game, res.move);
    expect(game.reason).not.toBe("stalemate");
    expect(res.score).toBeGreaterThan(500);
  });

  it("reports no move when mated or stalemated", () => {
    const mated = search(
      "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3",
      3
    );
    expect(mated.move).toBeNull();
    const stalemated = search("k7/8/1Q6/8/8/8/8/K7 b - - 0 1", 3);
    expect(stalemated.move).toBeNull();
  });

  it("is deterministic under a fixed seed", () => {
    for (const level of ["novice", "normal", "expert"] as const) {
      const run = () =>
        chessSearchBestMove(
          ChessEnginePosition.fromMoves([
            { from: [4, 1], to: [4, 3] },
            { from: [4, 6], to: [4, 4] },
          ]),
          { level, seed: 42, depth: level === "novice" ? 2 : 5, book: false },
          new ChessSearcher(16)
        );
      expect(run().move).toEqual(run().move);
    }
  });

  it("has a legal opening book that varies with the seed", () => {
    const book = chessOpeningBook();
    expect(book.size).toBeGreaterThan(50);
    for (const line of CHESS_BOOK_LINES) {
      const game = new ChessGame();
      const pos = ChessEnginePosition.initial();
      for (const uci of line.split(" ")) {
        const m = parseUci(pos, uci);
        expect(m, `${uci} in ${line}`).toBeGreaterThan(0);
        pos.make(m);
        expect(
          game.play(
            {
              from: squareOf(uci.slice(0, 2)),
              to: squareOf(uci.slice(2, 4)),
            },
            game.turn
          ).ok
        ).toBe(true);
      }
    }
    const firsts = new Set<string>();
    for (let seed = 0; seed < 40; seed++) {
      const res = engineSearch("chess", [], { level: "expert", seed });
      expect(res.book).toBe(true);
      firsts.add(uciOfMove(res.move!));
    }
    expect(firsts.size).toBeGreaterThanOrEqual(3);
    // 新手 plays without the book.
    expect(engineSearch("chess", [], { level: "novice", seed: 1 }).book).toBe(
      false
    );
  });

  it("returns a legal move within each level's time", () => {
    // An Italian middlegame (out of the book).
    const moves: Move[] = [];
    const game = new ChessGame();
    for (const uci of "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d4 e5d4 c3d4 c5b4 b1c3 f6e4 e1g1".split(
      " "
    )) {
      const m: Move = {
        from: squareOf(uci.slice(0, 2)),
        to: squareOf(uci.slice(2)),
      };
      expect(game.play(m, game.turn).ok).toBe(true);
      moves.push(m);
    }
    for (const level of ENGINE_LEVEL_ORDER) {
      const t0 = Date.now();
      const res = engineSearch("chess", moves, { level, seed: 3 });
      const took = Date.now() - t0;
      expect(res.book).toBe(false);
      expect(took, level).toBeLessThanOrEqual(
        ENGINE_LEVELS[level].timeMs * 1.1 + 150
      );
      const copy = ChessGame.fromMoves(moves);
      expect(copy.play(res.move!, copy.turn).ok, level).toBe(true);
    }
  }, 30_000);

  it("plays a 60-ply self-play game without illegal moves", () => {
    const game = new ChessGame();
    let seed = 1;
    while (!game.over && game.moves.length < 60) {
      const level = game.turn === "r" ? "normal" : "novice";
      const res = engineSearch("chess", game.moves, {
        level,
        depth: level === "novice" ? 2 : 3,
        seed: seed++,
      });
      playOn(game, res.move);
    }
    expect(game.moves.length).toBeGreaterThan(20);
  }, 30_000);
});

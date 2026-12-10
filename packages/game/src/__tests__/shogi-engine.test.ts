import { describe, expect, it } from "vite-plus/test";
import {
  engineSearch,
  evaluateShogiPosition,
  fromUsiMove,
  isLegalShogiMove,
  legalShogiMoves,
  SHOGI_START_SFEN,
  ShogiEnginePosition,
  ShogiGame,
  shogiPerft,
  shogiSearchBestMove,
  shogiToRulesMove,
  toUsiMove,
} from "../index";

describe("Shogi Perft & engine/rules agreement", () => {
  it("matches exact standard Shogi initial position Perft (depths 1–3)", () => {
    const pos = ShogiEnginePosition.fromSfen(SHOGI_START_SFEN);
    expect(shogiPerft(pos, 1)).toBe(30);
    expect(shogiPerft(pos, 2)).toBe(900);
    expect(shogiPerft(pos, 3)).toBe(25470);
  });

  it("matches exact standard Shogi initial position Perft depth 4 (719731)", () => {
    const pos = ShogiEnginePosition.fromSfen(SHOGI_START_SFEN);
    expect(shogiPerft(pos, 4)).toBe(719731);
  });

  it("engine move generator agrees 100% with rules on drops, Nifu, promotion & Uchifuzume", () => {
    const sfens = [
      SHOGI_START_SFEN,
      // Uchifuzume position (P*5b must be excluded by both!)
      "3lkl3/9/4G4/9/9/9/9/9/4K4 b P 1",
      // Nifu + Tokin + hands + optional/forced promotion
      "4k4/3P5/9/9/4P+P3/9/9/9/4K4 b 2PGS 1",
      // Midgame tactical position with both sides holding pieces
      "lnsgk2nl/1r4gs1/p1pppp1pp/1p4p2/7P1/2P6/PP1PPPP1P/1B5R1/LNSGKGSNL w B2p 12",
    ];
    for (const sfen of sfens) {
      const game = new ShogiGame(sfen);
      const rulesMoves = legalShogiMoves(game.board, game.hands, game.turn)
        .map(toUsiMove)
        .sort();
      const pos = ShogiEnginePosition.fromSfen(sfen);
      const buf = new Int32Array(600);
      const end = pos.generateMoves(buf, 0, false);
      const engineMoves: string[] = [];
      for (let i = 0; i < end; i++) {
        if (pos.makeMove(buf[i]!)) {
          engineMoves.push(toUsiMove(shogiToRulesMove(buf[i]!)));
          pos.unmakeMove();
        }
      }
      engineMoves.sort();
      expect(engineMoves, `Mismatch on SFEN: ${sfen}`).toEqual(rulesMoves);
    }
  });
});

describe("Shogi pure-TS AI engine", () => {
  it("evaluates hand pieces higher than equivalent board pieces and respects symmetry", () => {
    const start = ShogiEnginePosition.fromSfen(SHOGI_START_SFEN);
    // Start position is symmetric (+10 tempo for side to move)
    expect(Math.abs(evaluateShogiPosition(start))).toBeLessThan(30);

    const onBoard = ShogiEnginePosition.fromSfen(
      "4k4/9/9/9/4G4/9/9/9/4K4 b - 1"
    );
    const inHand = ShogiEnginePosition.fromSfen("4k4/9/9/9/9/9/9/9/4K4 b G 1");
    expect(evaluateShogiPosition(inHand)).toBeGreaterThan(
      evaluateShogiPosition(onBoard)
    );
  });

  it("finds mate-in-1 via hand drop (頭金 / head-gold mate)", () => {
    const sfen = "4k4/9/4P4/9/9/9/9/9/4K4 b G 1";
    const res = shogiSearchBestMove(ShogiEnginePosition.fromSfen(sfen), {
      depth: 2,
      book: false,
      seed: 1,
    });
    expect(res.move).not.toBeNull();
    expect(toUsiMove(res.move!)).toBe("G*5b");
    expect(res.mateIn).toBe(1);
  });

  it("finds mate-in-1 via board move (pushing pawn for 突步诘)", () => {
    const sfen = "3lkl3/9/3GPG3/9/9/9/9/9/4K4 b - 1";
    const res = shogiSearchBestMove(ShogiEnginePosition.fromSfen(sfen), {
      depth: 2,
      book: false,
      seed: 1,
    });
    expect(res.move).not.toBeNull();
    const g = new ShogiGame(sfen);
    expect(g.play(res.move!, "r").ok).toBe(true);
    expect(g.over).toBe(true);
    expect(g.reason).toBe("checkmate");
  });

  it("never plays illegal Uchifuzume even when it looks like mate", () => {
    // P*5b is illegal Uchifuzume, G*5b is legal checkmate!
    const sfen = "3lkl3/9/4G4/9/9/9/9/9/4K4 b PG 1";
    const res = shogiSearchBestMove(ShogiEnginePosition.fromSfen(sfen), {
      depth: 2,
      book: false,
      seed: 1,
    });
    expect(res.move).not.toBeNull();
    expect(toUsiMove(res.move!)).toBe("G*5b");
    const g = new ShogiGame(sfen);
    expect(isLegalShogiMove(g.board, g.hands, "r", res.move!)).toBe(true);
  });

  it("returns legal moves across all 4 difficulty levels via engineSearch", () => {
    const opening = [fromUsiMove("7g7f")!, fromUsiMove("3c3d")!];
    const g = ShogiGame.fromMoves(opening);
    for (const level of ["novice", "normal", "expert", "master"] as const) {
      const res = engineSearch("shogi", opening, {
        level,
        timeMs: 120,
        depth: level === "novice" ? 1 : 2,
        book: false,
        seed: 42,
      });
      expect(res.move).not.toBeNull();
      expect(isLegalShogiMove(g.board, g.hands, g.turn, res.move!)).toBe(true);
    }

    // Opening book returns a legal move from initial position
    const bookRes = engineSearch("shogi", [], { level: "normal", seed: 7 });
    expect(bookRes.book).toBe(true);
    expect(bookRes.move).not.toBeNull();
    const startGame = new ShogiGame();
    expect(
      isLegalShogiMove(startGame.board, startGame.hands, "r", bookRes.move!)
    ).toBe(true);
  });
});

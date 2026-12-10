/**
 * 国际象棋 rules (ChessGame on chess.js): special moves, endings, SAN,
 * stable piece ids, the variant interface, protocol and storage.
 */
import { Chess } from "chess.js";
import { describe, expect, it } from "vite-plus/test";
import { type Board, type Move, piecesOn, type Square } from "../board";
import { ChessGame, CHESS_START_FEN } from "../chess/game";
import { CHESS_RULES } from "../chess/index";
import { squareName, squareOf } from "../chess/squares";
import { normalizeRoomSettings } from "../protocol";
import { clientMessageSchemaFor, roomSettingsSchema } from "../protocol-schema";
import {
  decodeStoredMoves,
  encodeStoredMoves,
  type StoredMove,
} from "../stored-moves";
import { variantInfo } from "../variant";
import { moveText, pieceLabel } from "../move-text";
import { createGame, gameFromMoves, variantRules } from "../variant-rules";

/** "e2e4" / "e7e8q" → Move. */
function mv(uci: string): Move {
  const m: Move = {
    from: squareOf(uci.slice(0, 2)),
    to: squareOf(uci.slice(2, 4)),
  };
  if (uci[4]) m.promotion = uci[4].toUpperCase() as Move["promotion"];
  return m;
}

/** Play UCI moves, expecting each to be legal; returns the SAN list. */
function playAll(game: ChessGame, line: string): string[] {
  return line
    .split(" ")
    .filter(Boolean)
    .map((uci) => {
      const res = game.play(mv(uci), game.turn);
      if (!res.ok) throw new Error(`${uci}: ${res.error}`);
      return res.record.notation;
    });
}

const sq = (name: string): Square => squareOf(name);

function mulberry(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The board as chess.js letters (ignoring ids): "R" white rook, "p" black pawn. */
function letters(board: Board): string {
  let out = "";
  for (let y = 7; y >= 0; y--) {
    for (let x = 0; x < 8; x++) {
      const p = board[y]![x];
      out += p ? (p.side === "r" ? p.type : p.type.toLowerCase()) : ".";
    }
    out += "/";
  }
  return out;
}

function lettersOf(chess: Chess): string {
  return chess
    .board()
    .map((row) =>
      row
        .map((p) =>
          p ? (p.color === "w" ? p.type.toUpperCase() : p.type) : "."
        )
        .join("")
    )
    .join("/")
    .concat("/");
}

describe("chess squares", () => {
  it("map [x, y] to algebraic squares", () => {
    expect(squareName([0, 0])).toBe("a1");
    expect(squareName([7, 7])).toBe("h8");
    expect(squareName([4, 3])).toBe("e4");
    expect(squareOf("e4")).toEqual([4, 3]);
    expect(squareOf("h1")).toEqual([7, 0]);
  });
});

describe("ChessGame basics", () => {
  it("starts from the initial position, White ('r') first", () => {
    const g = new ChessGame();
    expect(g.variant).toBe("chess");
    expect(g.turn).toBe("r");
    expect(g.fen).toBe(CHESS_START_FEN);
    expect(g.board[0]!.map((p) => p?.type).join("")).toBe("RNBQKBNR");
    expect(g.board[7]!.map((p) => p?.type).join("")).toBe("RNBQKBNR");
    expect(g.board[0]![4]!.side).toBe("r");
    expect(g.board[7]![4]!.side).toBe("b");
    expect(g.board[1]!.every((p) => p?.type === "P" && p.side === "r")).toBe(
      true
    );
    // 32 distinct ids: White 0–15, Black 16–31.
    const ids = piecesOn(g.board).map((p) => p.piece.id);
    expect(new Set(ids).size).toBe(32);
    expect(g.board[0]![0]!.id).toBe(0);
    expect(g.board[7]![7]!.id).toBe(31);
  });

  it("refuses wrong turns, illegal moves and moves after the end", () => {
    const g = new ChessGame();
    expect(g.play(mv("e7e5"), "b")).toEqual({
      ok: false,
      error: "not_your_turn",
    });
    expect(g.play(mv("e2e5"), "r")).toEqual({ ok: false, error: "illegal" });
    expect(g.play(mv("e7e5"), "r")).toEqual({ ok: false, error: "illegal" });
    expect(g.play({ from: [8, 0], to: [4, 3] }, "r")).toEqual({
      ok: false,
      error: "illegal",
    });
    expect(g.play({ from: [4, 1], to: [4, 3], promotion: "Q" }, "r")).toEqual({
      ok: false,
      error: "illegal",
    });
    playAll(g, "f2f3 e7e5 g2g4 d8h4");
    expect(g.over).toBe(true);
    expect(g.play(mv("a2a3"), "r")).toEqual({ ok: false, error: "game_over" });
  });

  it("lists legal targets and owners", () => {
    const g = new ChessGame();
    const names = (list: Square[]) => list.map(squareName).sort();
    expect(names(g.legalTargets(sq("e2")))).toEqual(["e3", "e4"]);
    expect(names(g.legalTargets(sq("g1")))).toEqual(["f3", "h3"]);
    expect(g.legalTargets(sq("e4"))).toEqual([]);
    expect(g.legalTargets([9, 9])).toEqual([]);
    // The side not to move: its moves as if it were its turn.
    expect(names(g.legalTargets(sq("b8")))).toEqual(["a6", "c6"]);
    expect(g.ownerAt(4, 0)).toBe("r");
    expect(g.ownerAt(4, 7)).toBe("b");
    expect(g.ownerAt(4, 4)).toBeNull();
  });
});

describe("special moves", () => {
  it("castles both ways, the rook keeping its id", () => {
    const g = new ChessGame(
      "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1"
    );
    const rookH1 = g.board[0]![7]!.id;
    const rookA8 = g.board[7]![0]!.id;
    const king = g.board[0]![4]!.id;
    expect(g.legalTargets(sq("e1")).map(squareName).sort()).toEqual([
      "c1",
      "d1",
      "f1",
      "g1",
    ]);
    expect(playAll(g, "e1g1 e8c8")).toEqual(["O-O", "O-O-O"]);
    expect(g.board[0]![6]!).toMatchObject({ type: "K", id: king });
    expect(g.board[0]![5]!).toMatchObject({ type: "R", id: rookH1 });
    expect(g.board[0]![7]).toBeNull();
    expect(g.board[7]![2]!.type).toBe("K");
    expect(g.board[7]![3]!).toMatchObject({ type: "R", id: rookA8 });
    expect(g.board[7]![0]).toBeNull();
  });

  it("does not castle out of, through or into check", () => {
    // The black rook on f8 covers f1: no O-O; the queen side is free.
    const through = new ChessGame("4kr2/8/8/8/8/8/8/R3K2R w KQ - 0 1");
    expect(through.legalTargets(sq("e1")).map(squareName)).not.toContain("g1");
    expect(through.legalTargets(sq("e1")).map(squareName)).toContain("c1");
    expect(through.play(mv("e1g1"), "r").ok).toBe(false);
    // Into check: g1 covered.
    const into = new ChessGame("4k1r1/8/8/8/8/8/8/R3K2R w KQ - 0 1");
    expect(into.play(mv("e1g1"), "r").ok).toBe(false);
    // Out of check.
    const out = new ChessGame("4r1k1/8/8/8/8/8/8/R3K2R w KQ - 0 1");
    expect(out.inCheck).toBe(true);
    expect(out.play(mv("e1g1"), "r").ok).toBe(false);
    expect(out.play(mv("e1c1"), "r").ok).toBe(false);
    // b1 attacked does not stop O-O-O (the king does not cross it).
    const b1 = new ChessGame("1r2k3/8/8/8/8/8/8/R3K2R w KQ - 0 1");
    expect(b1.play(mv("e1c1"), "r").ok).toBe(true);
  });

  it("loses the right to castle after the king or rook moved", () => {
    const g = new ChessGame("r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1");
    playAll(g, "h1h2 a8a7 h2h1 a7a8");
    expect(g.play(mv("e1g1"), "r").ok).toBe(false);
    expect(g.play(mv("e1c1"), "r").ok).toBe(true);
    expect(g.play(mv("e8c8"), "b").ok).toBe(false);
    expect(g.play(mv("e8g8"), "b").ok).toBe(true);
  });

  it("takes en passant right away only, removing the pawn's id", () => {
    const g = new ChessGame();
    playAll(g, "e2e4 a7a6 e4e5 d7d5");
    const taken = g.board[4]![3]!.id; // d5
    const pawn = g.board[4]![4]!.id; // e5
    expect(g.legalTargets(sq("e5")).map(squareName).sort()).toEqual([
      "d6",
      "e6",
    ]);
    const res = g.play(mv("e5d6"), "r");
    expect(res.ok && res.record).toMatchObject({
      notation: "exd6",
      captured: "P",
    });
    expect(g.board[5]![3]!.id).toBe(pawn);
    expect(g.board[4]![3]).toBeNull();
    expect(piecesOn(g.board).map((p) => p.piece.id)).not.toContain(taken);

    // One move later it's gone.
    const late = new ChessGame();
    playAll(late, "e2e4 a7a6 e4e5 d7d5 h2h3 h7h6");
    expect(late.play(mv("e5d6"), "r").ok).toBe(false);
  });

  it("promotes only with a piece, to Q / R / B / N, keeping the id", () => {
    for (const piece of ["Q", "R", "B", "N"] as const) {
      const g = new ChessGame("4k3/1P6/8/8/8/8/8/4K3 w - - 0 1");
      const id = g.board[6]![1]!.id;
      expect(g.needsPromotion(sq("b7"), sq("b8"))).toBe(true);
      expect(g.needsPromotion(sq("e1"), sq("e2"))).toBe(false);
      // Without a piece: illegal (the page asks first).
      expect(g.play(mv("b7b8"), "r")).toEqual({ ok: false, error: "illegal" });
      const res = g.play({ ...mv("b7b8"), promotion: piece }, "r");
      expect(res.ok).toBe(true);
      expect(g.board[7]![1]).toMatchObject({ side: "r", type: piece, id });
      expect(g.moves[0]!.promotion).toBe(piece);
    }
    const g = new ChessGame("4k3/1P6/8/8/8/8/8/4K3 w - - 0 1");
    expect(g.play({ ...mv("b7b8"), promotion: "K" as never }, "r").ok).toBe(
      false
    );
    expect(g.play({ ...mv("b7b8"), promotion: "P" as never }, "r").ok).toBe(
      false
    );
  });

  it("writes promotions, captures and checks in SAN", () => {
    const g = new ChessGame("3r2k1/4P3/8/8/8/8/8/4K3 w - - 0 1");
    // exd8=Q+ (capture-promotion with check) — g8 king, d8 rook.
    const res = g.play({ ...mv("e7d8"), promotion: "Q" }, "r");
    expect(res.ok && res.record).toMatchObject({
      notation: "exd8=Q+",
      captured: "R",
      check: true,
      promotion: "Q",
    });
    const h = new ChessGame("8/4P2k/8/8/8/8/8/4K3 w - - 0 1");
    expect(playAll(h, "e7e8q")).toEqual(["e8=Q"]);
    const n = new ChessGame("k7/4P3/8/8/8/8/8/4K3 w - - 0 1");
    expect(playAll(n, "e7e8n")).toEqual(["e8=N"]);
    const check = new ChessGame("7k/4P3/8/8/8/8/8/4K3 w - - 0 1");
    expect(playAll(check, "e7e8q")).toEqual(["e8=Q+"]);
  });

  it("disambiguates SAN (Nbd7, R1a3, Qh4e1)", () => {
    const g = new ChessGame();
    expect(playAll(g, "g1f3 g8f6 d2d4 d7d6 b1c3 b8d7")).toEqual([
      "Nf3",
      "Nf6",
      "d4",
      "d6",
      "Nc3",
      "Nbd7",
    ]);
    const rooks = new ChessGame("4k3/8/R7/8/8/8/8/R3K3 w - - 0 1");
    expect(playAll(rooks, "a1a3")).toEqual(["R1a3"]);
    const queens = new ChessGame("1k6/8/8/8/4Q2Q/8/8/K6Q w - - 0 1");
    expect(playAll(queens, "h4e1")).toEqual(["Qh4e1"]);
  });
});

describe("endings", () => {
  it("checkmate wins (# in SAN)", () => {
    const g = new ChessGame();
    expect(playAll(g, "e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7")).toEqual([
      "e4",
      "e5",
      "Bc4",
      "Nc6",
      "Qh5",
      "Nf6",
      "Qxf7#",
    ]);
    expect([g.result, g.reason]).toEqual(["r", "checkmate"]);
    expect(g.moves.at(-1)!.check).toBe(true);
    expect(g.inCheck).toBe(true);
    const fool = new ChessGame();
    playAll(fool, "f2f3 e7e5 g2g4 d8h4");
    expect([fool.result, fool.reason]).toEqual(["b", "checkmate"]);
  });

  it("stalemate is a draw", () => {
    // Black king a8, White queen to b6: no move, no check.
    const g = new ChessGame("k7/8/8/1Q6/8/8/8/K7 w - - 0 1");
    playAll(g, "b5b6");
    expect(g.inCheck).toBe(false);
    expect([g.result, g.reason]).toEqual(["draw", "stalemate"]);
    expect(variantInfo("chess").stalemate).toBe("draw");
  });

  it("insufficient material is a draw", () => {
    // King takes the last piece: K v K.
    const kk = new ChessGame("8/8/8/8/k7/3q4/4K3/8 w - - 0 1");
    playAll(kk, "e2d3");
    expect([kk.result, kk.reason]).toEqual(["draw", "insufficient_material"]);
    // K + B v K and K + N v K after a capture.
    const kb = new ChessGame("8/8/8/4k3/3r4/2B1K3/8/8 w - - 0 1");
    playAll(kb, "c3d4");
    expect(kb.reason).toBe("insufficient_material");
    const kn = new ChessGame("8/8/8/4k3/8/3pK3/8/7N w - - 0 1");
    playAll(kn, "e3d3");
    expect(kn.reason).toBe("insufficient_material");
    // Bishops on the same colour.
    const bb = new ChessGame("1b6/8/8/4k3/8/4K3/3r4/2B5 w - - 0 1");
    playAll(bb, "e3d2");
    expect(bb.reason).toBe("insufficient_material");
    // K + R v K goes on.
    const kr = new ChessGame("8/8/8/8/k2n4/4K3/8/R7 w - - 0 1");
    playAll(kr, "e3d4");
    expect(kr.over).toBe(false);
    expect(variantInfo("chess").endReasons).toContain("insufficient_material");
  });

  it("threefold repetition is a draw", () => {
    const g = new ChessGame();
    playAll(g, "g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1");
    expect(g.over).toBe(false);
    playAll(g, "f6g8");
    expect([g.result, g.reason]).toEqual(["draw", "repetition"]);
  });

  it("the fifty-move rule is a draw, but a mate on the last move wins", () => {
    const g = new ChessGame("8/8/4k3/8/8/2K5/8/R7 w - - 99 80");
    expect(g.over).toBe(false);
    playAll(g, "a1a2");
    expect([g.result, g.reason]).toEqual(["draw", "fifty_moves"]);
    // A capture or pawn move resets the count.
    const p = new ChessGame("8/8/4k3/8/8/2K5/P7/R7 w - - 99 80");
    playAll(p, "a2a3");
    expect(p.over).toBe(false);
    // Mate with the hundredth quiet ply.
    const mate = new ChessGame("6k1/5ppp/8/8/8/8/8/R5K1 w - - 99 80");
    playAll(mate, "a1a8");
    expect([mate.result, mate.reason]).toEqual(["r", "checkmate"]);
  });

  it("resign / timeout / abandon / agreement as in xiangqi, flagging against a bare king draws", () => {
    const a = new ChessGame();
    a.resign("r");
    expect([a.result, a.reason]).toEqual(["b", "resign"]);
    const b = new ChessGame();
    b.timeout("b");
    expect([b.result, b.reason]).toEqual(["r", "timeout"]);
    const c = new ChessGame();
    c.abandon("r");
    expect([c.result, c.reason]).toEqual(["b", "abandon"]);
    const d = new ChessGame();
    d.agreeDraw();
    expect([d.result, d.reason]).toEqual(["draw", "agreement"]);
    // White flags, Black has only its king: draw.
    const bare = new ChessGame("8/8/4k3/8/8/2K5/P7/R7 b - - 0 1");
    bare.timeout("r");
    expect([bare.result, bare.reason]).toEqual(["draw", "timeout"]);
    const notBare = new ChessGame("8/8/4k3/8/8/2K5/P7/R7 b - - 0 1");
    notBare.timeout("b");
    expect([notBare.result, notBare.reason]).toEqual(["r", "timeout"]);
  });
});

describe("chess board and ids against chess.js", () => {
  it("random games: same board as chess.js, ids stable and unique", () => {
    let promotions = 0;
    let castles = 0;
    let enPassant = 0;
    for (let seed = 1; seed <= 12; seed++) {
      const rand = mulberry(seed);
      const game = new ChessGame();
      const ref = new Chess();
      let prev = game.board;
      while (!game.over && game.moves.length < 300) {
        const all = ref.moves({ verbose: true });
        // Prefer special moves now and then so they all show up.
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
        const move: Move = { from: squareOf(m.from), to: squareOf(m.to) };
        if (m.promotion)
          move.promotion = m.promotion.toUpperCase() as Move["promotion"];
        const res = game.play(move, game.turn);
        expect(res.ok).toBe(true);
        ref.move(m);
        if (!res.ok) break;
        expect(res.record.notation).toBe(m.san);
        expect(letters(game.board)).toBe(lettersOf(ref));
        expect(game.fen).toBe(ref.fen());
        // ids: the mover keeps its id, nobody else changes square or id
        // except a castling rook; a captured piece leaves.
        const before = new Map(
          piecesOn(prev).map(({ piece, square }) => [
            piece.id,
            { piece, square },
          ])
        );
        const after = piecesOn(game.board);
        expect(new Set(after.map((p) => p.piece.id)).size).toBe(after.length);
        const mover = before.get(prev[move.from![1]]![move.from![0]]!.id)!;
        const landed = game.board[move.to[1]]![move.to[0]]!;
        expect(landed.id).toBe(mover.piece.id);
        expect(landed.type).toBe(
          m.promotion ? m.promotion.toUpperCase() : mover.piece.type
        );
        for (const { piece, square } of after) {
          const was = before.get(piece.id);
          expect(was).toBeDefined();
          expect(was!.piece.side).toBe(piece.side);
          if (
            piece.id !== mover.piece.id &&
            !(
              (m.isKingsideCastle() || m.isQueensideCastle()) &&
              piece.type === "R"
            )
          )
            expect(was!.square).toEqual(square);
        }
        expect(after.length).toBe(before.size - (m.captured ? 1 : 0));
        if (m.isPromotion()) promotions++;
        if (m.isKingsideCastle() || m.isQueensideCastle()) castles++;
        if (m.isEnPassant()) enPassant++;
        prev = game.board;
      }
      const replay = gameFromMoves("chess", game.moves);
      expect(replay.board).toEqual(game.board);
      expect([replay.result, replay.reason]).toEqual([
        game.result,
        game.reason,
      ]);
    }
    expect(promotions).toBeGreaterThan(5);
    expect(castles).toBeGreaterThan(5);
    expect(enPassant).toBeGreaterThan(2);
  }, 60_000);
});

describe("chess through the variant interface", () => {
  it("is registered and playable", () => {
    expect(variantRules("chess")).toBe(CHESS_RULES);
    const g = createGame("chess");
    expect(g).toBeInstanceOf(ChessGame);
    expect(variantInfo("chess").playable).toBe(true);
    expect(variantInfo("chess").endReasons).toEqual([
      "checkmate",
      "stalemate",
      "insufficient_material",
      "repetition",
      "fifty_moves",
    ]);
  });

  it("writes SAN in both languages, no WXF", () => {
    const g = createGame("chess");
    const res = g.play(mv("g1f3"), "r");
    expect(res.ok).toBe(true);
    const record = g.moves[0]!;
    expect(record.wxf).toBeUndefined();
    expect(moveText("chess", record, "zh")).toBe("Nf3");
    expect(moveText("chess", record, "en")).toBe("Nf3");
    expect(CHESS_RULES.pieceLabel("r", "Q")).toBe("♛︎");
    expect(CHESS_RULES.pieceLabel("b", "N")).toBe("♞︎");
    expect(pieceLabel("chess", "r", "K")).toBe("\u265A\ufe0e");
  });

  it("replays move lists (illegal → throws) and xiangqi still never promotes", () => {
    const moves = [mv("e2e4"), mv("e7e5")];
    expect(gameFromMoves("chess", moves).moves.map((m) => m.notation)).toEqual([
      "e4",
      "e5",
    ]);
    expect(() => gameFromMoves("chess", [mv("e2e5")])).toThrow();
    expect(createGame("xiangqi").needsPromotion([0, 3], [0, 4])).toBe(false);
  });
});

describe("chess protocol and storage", () => {
  it("accepts chess rooms", () => {
    const s = roomSettingsSchema.parse({ variant: "chess" });
    expect(s.variant).toBe("chess");
    expect(roomSettingsSchema.parse({}).variant).toBe("xiangqi");
    expect(normalizeRoomSettings({ ...s, variant: "chess" }).variant).toBe(
      "chess"
    );
  });

  it("parses chess moves on the 8 × 8 board, with promotion", () => {
    const schema = clientMessageSchemaFor("chess");
    const msg = (from: number[], to: number[], extra = {}) =>
      JSON.parse(JSON.stringify({ t: "move", from, to, ply: 0, ...extra }));
    expect(schema.safeParse(msg([0, 0], [7, 7])).success).toBe(true);
    expect(schema.safeParse(msg([8, 0], [7, 7])).success).toBe(false);
    expect(schema.safeParse(msg([0, 0], [0, 8])).success).toBe(false);
    for (const p of ["Q", "R", "B", "N"])
      expect(schema.parse(msg([4, 6], [4, 7], { promotion: p }))).toMatchObject(
        { promotion: p }
      );
    expect(
      schema.safeParse(msg([4, 6], [4, 7], { promotion: "K" })).success
    ).toBe(false);
  });

  it("stores promotions and replays them", () => {
    const g = new ChessGame();
    playAll(g, "h2h4 g7g5 h4g5 h7h6 g5h6 g8f6 h6h7 f6g8 h7g8q");
    const stored = encodeStoredMoves(g.moves);
    expect(stored.at(-1)).toEqual([7, 6, 6, 7, "Q"] satisfies StoredMove);
    expect(stored[0]).toEqual([7, 1, 7, 3]);
    const json = JSON.parse(JSON.stringify(stored));
    const decoded = decodeStoredMoves(json)!;
    expect(decoded.at(-1)).toEqual({
      from: [7, 6],
      to: [6, 7],
      promotion: "Q",
    });
    const replay = gameFromMoves("chess", decoded);
    expect(replay.moves.at(-1)!.notation).toBe("hxg8=Q");
    expect(replay.board).toEqual(g.board);
  });
});

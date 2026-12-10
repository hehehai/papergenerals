import { describe, expect, it } from "vite-plus/test";
import { allLegalMoves, legalMoves, type Move } from "../rules";
import { XiangqiGame } from "../game";
import { normalizeRoomSettings } from "../protocol";
import {
  clientMessageSchema,
  clientMessageSchemaFor,
  roomSettingsSchema,
} from "../protocol-schema";
import {
  DEFAULT_VARIANT,
  LEGACY_VARIANT,
  isOnBoard,
  variantInfo,
  variantOf,
  VARIANTS,
} from "../variant";
import { moveText, pieceLabel } from "../move-text";
import { createGame, gameFromMoves, variantRules } from "../variant-rules";
import {
  decodeStoredMove,
  decodeStoredMoves,
  encodeStoredMove,
  encodeStoredMoves,
} from "../stored-moves";
import {
  engineSearch,
  EnginePosition,
  EngineSearcher,
  searchBestMove,
} from "../engine";
import { designOf, FOREST_SET, setPieceTypeOf, soundPresetOf } from "../design";

function mulberry(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("variant info", () => {
  it("knows all three boards", () => {
    // display order: chess first (the default game)
    expect(VARIANTS).toEqual(["chess", "xiangqi", "shogi"]);
    // new choices default to chess; data from before variants is xiangqi
    expect(DEFAULT_VARIANT).toBe("chess");
    expect(LEGACY_VARIANT).toBe("xiangqi");
    const xq = variantInfo("xiangqi");
    expect([xq.files, xq.ranks, xq.placement]).toEqual([9, 10, "intersection"]);
    expect(xq.pieceTypes).toEqual(["K", "A", "B", "N", "R", "C", "P"]);
    expect(xq.promotion).toBe(false);
    expect(xq.playable).toBe(true);
    const chess = variantInfo("chess");
    expect([chess.files, chess.ranks, chess.placement]).toEqual([
      8,
      8,
      "square",
    ]);
    expect(chess.pieceTypes).toEqual(["K", "Q", "R", "B", "N", "P"]);
    expect(chess.promotion).toBe(true);
    expect(chess.stalemate).toBe("draw");
    expect(xq.stalemate).toBe("loss");
    const shogi = variantInfo("shogi");
    expect([shogi.files, shogi.ranks, shogi.placement]).toEqual([
      9,
      9,
      "square",
    ]);
    expect(shogi.promotion).toBe(true);
    expect(shogi.hasHands).toBe(true);
    expect(shogi.stalemate).toBe("loss");
    expect(shogi.playable).toBe(true);
  });

  it("checks squares per variant", () => {
    expect(isOnBoard("xiangqi", [8, 9])).toBe(true);
    expect(isOnBoard("xiangqi", [9, 0])).toBe(false);
    expect(isOnBoard("xiangqi", [0, 10])).toBe(false);
    expect(isOnBoard("chess", [7, 7])).toBe(true);
    expect(isOnBoard("chess", [8, 0])).toBe(false);
    expect(isOnBoard("chess", [0, 8])).toBe(false);
    expect(isOnBoard("chess", [-1, 0])).toBe(false);
    expect(isOnBoard("chess", [0.5, 0])).toBe(false);
  });

  it("treats data from before variants as xiangqi", () => {
    expect(variantOf(undefined)).toBe("xiangqi");
    expect(variantOf(null)).toBe("xiangqi");
    expect(variantOf({})).toBe("xiangqi");
    expect(variantOf({ variant: "go" })).toBe("xiangqi");
    expect(variantOf({ variant: "chess" })).toBe("chess");
  });
});

describe("room settings", () => {
  it("default to xiangqi when the client sends no variant", () => {
    const s = roomSettingsSchema.parse({});
    expect(s.variant).toBe("xiangqi");
    expect(s.hostSide).toBe("r");
    const old = roomSettingsSchema.parse({
      timeControl: null,
      allowCustomPieces: false,
      hostSide: "b",
      listed: false,
    });
    expect(old).toEqual({
      variant: "xiangqi",
      timeControl: null,
      allowCustomPieces: false,
      hostSide: "b",
      listed: false,
      allowSpectators: true,
      allowEmotes: true,
    });
    expect(roomSettingsSchema.parse({ allowSpectators: false })).toMatchObject({
      allowSpectators: false,
    });
  });

  it("accept xiangqi, refuse unknown and not-yet-playable variants", () => {
    expect(roomSettingsSchema.parse({ variant: "xiangqi" }).variant).toBe(
      "xiangqi"
    );
    expect(roomSettingsSchema.safeParse({ variant: "go" }).success).toBe(false);
    // Chess rooms open once its rules exist (variantInfo().playable).
    expect(roomSettingsSchema.safeParse({ variant: "chess" }).success).toBe(
      variantInfo("chess").playable
    );
  });

  it("normalize settings persisted before variants", () => {
    const stored = {
      timeControl: { initialMs: 600_000, incrementMs: 5000 },
      allowCustomPieces: true,
      hostSide: "random" as const,
      listed: true,
    };
    expect(normalizeRoomSettings(stored)).toEqual({
      ...stored,
      variant: "xiangqi",
      allowSpectators: true,
      allowEmotes: true,
    });
    expect(
      normalizeRoomSettings({ ...stored, allowSpectators: false })
        .allowSpectators
    ).toBe(false);
    expect(normalizeRoomSettings({ ...stored, variant: "chess" }).variant).toBe(
      "chess"
    );
  });
});

describe("move messages", () => {
  const move = (from: number[], to: number[], extra = {}) => ({
    t: "move",
    from,
    to,
    ply: 3,
    ...extra,
  });

  it("parse messages of older clients unchanged", () => {
    const xq = clientMessageSchemaFor("xiangqi");
    const msg = xq.parse(move([7, 2], [4, 2]));
    expect(msg).toEqual({ t: "move", from: [7, 2], to: [4, 2], ply: 3 });
    expect(clientMessageSchema.parse(move([7, 2], [4, 2]))).toEqual(msg);
    expect(xq.parse({ t: "resign" })).toEqual({ t: "resign" });
    expect(xq.parse({ t: "quick", id: "hello" })).toEqual({
      t: "quick",
      id: "hello",
    });
  });

  it("check squares against the room's board", () => {
    const xq = clientMessageSchemaFor("xiangqi");
    expect(xq.safeParse(move([8, 9], [0, 0])).success).toBe(true);
    expect(xq.safeParse(move([9, 0], [0, 0])).success).toBe(false);
    expect(xq.safeParse(move([0, 0], [0, 10])).success).toBe(false);
    const chess = clientMessageSchemaFor("chess");
    expect(chess.safeParse(move([0, 0], [7, 7])).success).toBe(true);
    expect(chess.safeParse(move([8, 0], [7, 7])).success).toBe(false);
    expect(chess.safeParse(move([0, 8], [7, 7])).success).toBe(false);
    expect(chess.safeParse(move([0, 0], [0, 9])).success).toBe(false);
    // The variant-free schema allows the largest board.
    expect(clientMessageSchema.safeParse(move([8, 9], [0, 0])).success).toBe(
      true
    );
    expect(clientMessageSchema.safeParse(move([9, 0], [0, 0])).success).toBe(
      false
    );
  });

  it("allow promotion only where pawns promote", () => {
    const xq = clientMessageSchemaFor("xiangqi");
    expect(xq.safeParse(move([0, 3], [0, 4], { promotion: "Q" })).success).toBe(
      false
    );
    expect(
      xq.safeParse(move([0, 3], [0, 4], { promotion: undefined })).success
    ).toBe(true);
    const chess = clientMessageSchemaFor("chess");
    const promo = chess.parse(move([4, 6], [4, 7], { promotion: "Q" }));
    expect(promo).toMatchObject({ promotion: "Q" });
    expect(chess.parse(move([4, 1], [4, 3]))).not.toHaveProperty("promotion");
    expect(
      chess.safeParse(move([4, 6], [4, 7], { promotion: "K" })).success
    ).toBe(false);
    expect(
      chess.safeParse(move([4, 6], [4, 7], { promotion: "P" })).success
    ).toBe(false);
  });
});

describe("stored moves", () => {
  it("read rows written before promotions", () => {
    expect(
      decodeStoredMoves([
        [7, 2, 4, 2],
        [7, 9, 6, 7],
      ])
    ).toEqual([
      { from: [7, 2], to: [4, 2] },
      { from: [7, 9], to: [6, 7] },
    ]);
    expect(decodeStoredMoves([])).toEqual([]);
  });

  it("round-trip promotions", () => {
    const moves: Move[] = [
      { from: [4, 1], to: [4, 3] },
      { from: [0, 6], to: [0, 7], promotion: "N" },
    ];
    const stored = encodeStoredMoves(moves);
    expect(stored).toEqual([
      [4, 1, 4, 3],
      [0, 6, 0, 7, "N"],
    ]);
    expect(decodeStoredMoves(JSON.parse(JSON.stringify(stored)))).toEqual(
      moves
    );
    expect(encodeStoredMove({ from: [1, 2], to: [3, 4] })).toHaveLength(4);
  });

  it("reject malformed rows", () => {
    expect(decodeStoredMove([1, 2, 3])).toBeNull();
    expect(decodeStoredMove([1, 2, 3, "4"])).toBeNull();
    expect(decodeStoredMove([1, 2, 3, 4, "K"])).toBeNull();
    expect(decodeStoredMove({ from: [1, 2] })).toBeNull();
    expect(decodeStoredMoves("[]")).toBeNull();
    expect(decodeStoredMoves([[1, 2, 3, 4], null])).toBeNull();
  });
});

describe("variant rules", () => {
  it("create xiangqi games by default", () => {
    const g = createGame();
    expect(g.variant).toBe("xiangqi");
    expect(g).toBeInstanceOf(XiangqiGame);
    expect(createGame("xiangqi").board).toEqual(new XiangqiGame().board);
    expect(variantRules("xiangqi").info).toBe(variantInfo("xiangqi"));
  });

  it("implement every variant and refuse unknown ones", () => {
    for (const v of VARIANTS) {
      expect(variantRules(v).info).toBe(variantInfo(v));
      expect(createGame(v).variant).toBe(v);
      expect(variantInfo(v).playable).toBe(true);
    }
    expect(() => variantRules("go" as never)).toThrow(/Unknown variant/);
    expect(() => engineSearch("go" as never, [])).toThrow();
  });

  it("write xiangqi moves in the page's language", () => {
    const g = createGame("xiangqi");
    const res = g.play({ from: [7, 2], to: [4, 2] }, "r");
    expect(res.ok).toBe(true);
    const record = g.moves[0]!;
    expect(moveText("xiangqi", record, "zh")).toBe("炮二平五");
    expect(moveText("xiangqi", record, "en")).toBe("C2.5");
    expect(variantRules("xiangqi").pieceLabel("r", "K")).toBe("帅");
    expect(variantRules("xiangqi").pieceLabel("b", "P")).toBe("卒");
    // The light helpers (no rules loaded) say the same.
    expect(pieceLabel("xiangqi", "r", "K")).toBe("帅");
    expect(pieceLabel("xiangqi", "b", "A")).toBe("士");
  });

  it("reject a promotion in xiangqi", () => {
    const g = createGame("xiangqi");
    expect(g.play({ from: [0, 3], to: [0, 4], promotion: "Q" }, "r")).toEqual({
      ok: false,
      error: "illegal",
    });
    expect(g.moves).toHaveLength(0);
    expect(() =>
      gameFromMoves("xiangqi", [{ from: [0, 3], to: [0, 4], promotion: "Q" }])
    ).toThrow();
  });

  it("play whole games through the interface exactly like XiangqiGame", () => {
    let finished = 0;
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const rand = mulberry(seed);
      const viaInterface = createGame("xiangqi");
      const direct = new XiangqiGame();
      const moves: Move[] = [];
      while (!direct.over && moves.length < 400) {
        const legal = allLegalMoves(direct.board, direct.turn);
        const m = legal[Math.floor(rand() * legal.length)]!;
        // Legal targets match the rules function.
        expect(viaInterface.legalTargets(m.from!)).toEqual(
          legalMoves(direct.board, m.from![0], m.from![1])
        );
        const a = viaInterface.play(m, viaInterface.turn);
        const b = direct.play(m, direct.turn);
        expect(a).toEqual(b);
        expect(viaInterface.board).toEqual(direct.board);
        expect(viaInterface.inCheck).toBe(direct.inCheck);
        moves.push(m);
      }
      expect(viaInterface.result).toBe(direct.result);
      expect(viaInterface.reason).toBe(direct.reason);
      expect(viaInterface.moves).toEqual(direct.moves);
      if (direct.over) finished++;
      // Replaying the list gives the same game.
      const replayed = gameFromMoves("xiangqi", moves);
      const fromMoves = XiangqiGame.fromMoves(moves);
      expect(replayed.moves).toEqual(fromMoves.moves);
      expect(replayed.result).toBe(fromMoves.result);
      expect(replayed.reason).toBe(fromMoves.reason);
      expect(replayed.board).toEqual(fromMoves.board);
      // Round trip through storage.
      expect(decodeStoredMoves(encodeStoredMoves(moves))).toEqual(moves);
    }
    expect(finished).toBeGreaterThan(0);
  });

  it("ask the variant's engine like calling it directly", () => {
    const moves: Move[] = [
      { from: [7, 2], to: [4, 2] },
      { from: [7, 9], to: [6, 7] },
    ];
    const options = { depth: 3, seed: 7, book: false, noise: 0 };
    const a = engineSearch("xiangqi", moves, options);
    const b = searchBestMove(
      EnginePosition.fromMoves(moves),
      options,
      new EngineSearcher()
    );
    expect(a.move).toEqual(b.move);
    expect(a.score).toBe(b.score);
    expect(a.depth).toBe(b.depth);
  });
});

describe("piece sets across variants", () => {
  it("map board pieces onto set slots", () => {
    expect(setPieceTypeOf("K")).toBe("K");
    expect(setPieceTypeOf("B")).toBe("B");
    expect(setPieceTypeOf("C")).toBe("C");
    // The queen has its own slot (phase ⑥).
    expect(setPieceTypeOf("Q")).toBe("Q");
    expect(designOf(FOREST_SET, "N")).toBe(FOREST_SET.pieces.N);
    expect(designOf(FOREST_SET, "Q")).toBe(FOREST_SET.pieces.Q);
    expect(designOf(null, "K")).toBeNull();
    expect(soundPresetOf({ sounds: { N: "meow" } }, "N")).toBe("meow");
    expect(soundPresetOf({ sounds: { N: "meow" } }, "Q")).toBe("default");
  });
});

describe("kick messages (观战)", () => {
  it("carry a bench key, nothing else", () => {
    const parse = (m: unknown) =>
      clientMessageSchemaFor("xiangqi").safeParse(m).success;
    expect(parse({ t: "kick", key: "abc123" })).toBe(true);
    expect(parse({ t: "kick", key: "" })).toBe(false);
    expect(parse({ t: "kick", key: "x".repeat(33) })).toBe(false);
    expect(parse({ t: "kick" })).toBe(false);
  });
});

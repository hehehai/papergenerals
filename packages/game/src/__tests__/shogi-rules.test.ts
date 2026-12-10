import { describe, expect, it } from "vite-plus/test";
import {
  at,
  boardText,
  clientMessageSchemaFor,
  createGame,
  decodeStoredMove,
  decodeStoredMoves,
  encodeStoredMove,
  encodeStoredMoves,
  fromUsiMove,
  fromUsiSquare,
  hasAnyLegalShogiMove,
  isDropMove,
  isLegalShogiMove,
  lastMoveText,
  legalShogiMoves,
  moveText,
  parseBoardText,
  parseLastMove,
  parseSfen,
  pieceLabel,
  SHOGI_MOVE_LIMIT,
  SHOGI_START_SFEN,
  ShogiGame,
  shogiPositionProblems,
  toSfen,
  toUsiMove,
  toUsiSquare,
  whyIllegalShogi,
  type Move,
} from "../index";

const sq = (usi: string) => {
  const s = fromUsiSquare(usi);
  if (!s) throw new Error(`Bad USI square: ${usi}`);
  return s;
};

const mv = (usi: string): Move => {
  const m = fromUsiMove(usi);
  if (!m) throw new Error(`Bad USI move: ${usi}`);
  return m;
};

describe("Shogi SFEN, USI & coordinate mapping", () => {
  it("maps internal [x, y] to traditional 9a–1i coordinates bijectively", () => {
    expect(toUsiSquare([0, 8])).toBe("9a");
    expect(toUsiSquare([8, 8])).toBe("1a");
    expect(toUsiSquare([0, 0])).toBe("9i");
    expect(toUsiSquare([8, 0])).toBe("1i");
    expect(toUsiSquare([2, 2])).toBe("7g");
    expect(toUsiSquare([2, 3])).toBe("7f");
    expect(toUsiSquare([7, 1])).toBe("2h");
    expect(toUsiSquare([1, 1])).toBe("8h");

    for (let y = 0; y < 9; y++) {
      for (let x = 0; x < 9; x++) {
        const usi = toUsiSquare([x, y]);
        expect(fromUsiSquare(usi)).toEqual([x, y]);
      }
    }
    expect(fromUsiSquare("0a")).toBeNull();
    expect(fromUsiSquare("9j")).toBeNull();
    expect(fromUsiSquare("7g7f")).toBeNull();
  });

  it("round-trips USI moves (normal, promotion, drop)", () => {
    for (const usi of ["7g7f", "8h2b+", "P*7f", "G*5b", "2h2d"]) {
      const m = fromUsiMove(usi);
      expect(m).not.toBeNull();
      expect(toUsiMove(m!)).toBe(usi);
    }
    expect(isDropMove(mv("P*7f"))).toBe(true);
    expect(isDropMove(mv("7g7f"))).toBe(false);
    expect(fromUsiMove("K*5e")).toBeNull();
    expect(fromUsiMove("P*5e+")).toBeNull();
  });

  it("round-trips standard and custom SFENs with promoted pieces and hands", () => {
    const start = parseSfen(SHOGI_START_SFEN);
    expect(start.turn).toBe("r");
    expect(start.moveNumber).toBe(1);
    expect(toSfen(start.board, start.hands, start.turn, start.moveNumber)).toBe(
      SHOGI_START_SFEN
    );

    const custom = "4k4/9/4+P4/9/4+R4/9/4+b4/9/4K4 w 2RBG3p 42";
    const parsed = parseSfen(custom);
    expect(parsed.turn).toBe("b");
    expect(parsed.moveNumber).toBe(42);
    expect(parsed.hands.r).toEqual({
      R: 2,
      B: 1,
      G: 1,
      S: 0,
      N: 0,
      L: 0,
      P: 0,
    });
    expect(parsed.hands.b).toEqual({
      R: 0,
      B: 0,
      G: 0,
      S: 0,
      N: 0,
      L: 0,
      P: 3,
    });
    expect(
      toSfen(parsed.board, parsed.hands, parsed.turn, parsed.moveNumber)
    ).toBe(custom);
  });
});

describe("Shogi StoredMove, protocol schema & live-games codec", () => {
  it("encodes and decodes normal, promoted, and drop moves without breaking chess/xiangqi", () => {
    const moves: Move[] = [
      { from: [2, 2], to: [2, 3] }, // normal
      { from: [1, 1], to: [7, 7], promote: true }, // shogi promotion
      { from: null, drop: "P", to: [2, 3] }, // shogi drop
      { from: [0, 6], to: [0, 7], promotion: "Q" }, // chess promotion
    ];
    const encoded = encodeStoredMoves(moves);
    expect(encoded).toEqual([
      [2, 2, 2, 3],
      [1, 1, 7, 7, "+"],
      ["*", "P", 2, 3],
      [0, 6, 0, 7, "Q"],
    ]);
    expect(decodeStoredMoves(encoded)).toEqual(moves);
    expect(encodeStoredMove({ from: null, drop: "G", to: [4, 7] })).toEqual([
      "*",
      "G",
      4,
      7,
    ]);
    expect(decodeStoredMove(["*", "K", 4, 4])).toBeNull();
    expect(decodeStoredMove([0, 0, 1, 1, "X"])).toBeNull();
  });

  it("validates Shogi room client messages via clientMessageSchemaFor", () => {
    const schema = clientMessageSchemaFor("shogi");
    expect(
      schema.safeParse({ t: "move", from: [2, 2], to: [2, 3], ply: 0 }).success
    ).toBe(true);
    expect(
      schema.safeParse({
        t: "move",
        from: [1, 1],
        to: [7, 7],
        promote: true,
        ply: 2,
      }).success
    ).toBe(true);
    expect(
      schema.safeParse({
        t: "move",
        from: null,
        drop: "P",
        to: [4, 4],
        ply: 4,
      }).success
    ).toBe(true);
    // Reject drop with promote or missing drop piece
    expect(
      schema.safeParse({
        t: "move",
        from: null,
        drop: "P",
        promote: true,
        to: [4, 4],
        ply: 4,
      }).success
    ).toBe(false);
    expect(
      schema.safeParse({ t: "move", from: null, to: [4, 4], ply: 4 }).success
    ).toBe(false);
    // Reject chess promotion field in shogi
    expect(
      schema.safeParse({
        t: "move",
        from: [2, 2],
        to: [2, 3],
        promotion: "Q",
        ply: 0,
      }).success
    ).toBe(false);
  });

  it("serializes and parses Shogi boardText and lastMoveText (including drops)", () => {
    const g = new ShogiGame("4k4/9/4+P4/9/4+R4/9/4+b4/9/4K4 b P 1");
    const txt = boardText(g.board);
    const parsed = parseBoardText(txt, "shogi");
    expect(parsed).not.toBeNull();
    expect(parsed!.some((p) => p.type === "+P" && p.side === "r")).toBe(true);
    expect(parsed!.some((p) => p.type === "+R" && p.side === "r")).toBe(true);
    expect(parsed!.some((p) => p.type === "+B" && p.side === "b")).toBe(true);

    const dropTxt = lastMoveText(null, [4, 5], "P");
    expect(dropTxt).toBe("*P45");
    expect(parseLastMove(dropTxt, "shogi")).toEqual({
      from: null,
      to: [4, 5],
      drop: "P",
    });
  });
});

describe("Shogi piece movement (all 14 piece types)", () => {
  const targetsOf = (sfen: string, fromUsi: string) => {
    const g = new ShogiGame(sfen);
    return g.legalTargets(sq(fromUsi)).map(toUsiSquare).sort();
  };

  it("moves all 8 base pieces accurately from center 5e", () => {
    // King: 8 squares
    expect(targetsOf("k8/9/9/9/4K4/9/9/9/9 b - 1", "5e")).toEqual(
      ["4d", "4e", "4f", "5d", "5f", "6d", "6e", "6f"].sort()
    );
    // Gold (Sente): 6 squares (no back-diagonals 4f, 6f)
    expect(targetsOf("k8/9/9/9/4G4/9/9/9/8K b - 1", "5e")).toEqual(
      ["4d", "4e", "5d", "5f", "6d", "6e"].sort()
    );
    // Gold (Gote): mirrored (no Gote back-diagonals 4d, 6d)
    expect(targetsOf("k8/9/9/9/4g4/9/9/9/8K w - 1", "5e")).toEqual(
      ["4e", "4f", "5d", "5f", "6e", "6f"].sort()
    );
    // Silver (Sente): 5 squares (front 3 + back-diagonals 2)
    expect(targetsOf("k8/9/9/9/4S4/9/9/9/8K b - 1", "5e")).toEqual(
      ["4d", "4f", "5d", "6d", "6f"].sort()
    );
    // Knight (Sente): 2 forward-L squares
    expect(targetsOf("k8/9/9/9/4N4/9/9/9/8K b - 1", "5e")).toEqual(
      ["4c", "6c"].sort()
    );
    // Knight (Gote): 2 downward-L squares
    expect(targetsOf("k8/9/9/9/4n4/9/9/9/8K w - 1", "5e")).toEqual(
      ["4g", "6g"].sort()
    );
    // Lance (Sente): straight forward ray
    expect(targetsOf("k8/9/9/9/4L4/9/9/9/8K b - 1", "5e")).toEqual(
      ["5a", "5b", "5c", "5d"].sort()
    );
    // Pawn (Sente): 1 square forward
    expect(targetsOf("k8/9/9/9/4P4/9/9/9/8K b - 1", "5e")).toEqual(["5d"]);
    // Rook: 16 orthogonal squares
    expect(targetsOf("k8/9/9/9/4R4/9/9/9/8K b - 1", "5e").length).toBe(16);
    // Bishop: 16 diagonal squares minus own K at 1i = 15 (k at 8a avoids check)
    expect(targetsOf("1k7/9/9/9/4B4/9/9/9/8K b - 1", "5e").length).toBe(15);
  });

  it("moves all 6 promoted pieces accurately from center 5e", () => {
    const goldDests = ["4d", "4e", "5d", "5f", "6d", "6e"].sort();
    for (const promo of ["+P", "+L", "+N", "+S"]) {
      expect(targetsOf(`k8/9/9/9/4${promo}4/9/9/9/8K b - 1`, "5e")).toEqual(
        goldDests
      );
    }
    // Dragon (+R): 16 orthogonal + 4 diagonal adjacent = 20
    expect(targetsOf("k8/9/9/9/4+R4/9/9/9/8K b - 1", "5e").length).toBe(20);
    // Horse (+B): 15 diagonal + 4 orthogonal adjacent = 19
    expect(targetsOf("1k7/9/9/9/4+B4/9/9/9/8K b - 1", "5e").length).toBe(19);
  });
});

describe("Shogi promotion rules", () => {
  it("distinguishes optional promotion from forced promotion", () => {
    // Sente pawns on distinct files: 6b -> 6a (forced), 5d -> 5c (optional), 4e -> 4d (none)
    const g = new ShogiGame("k8/3P5/9/4P4/5P3/9/9/9/8K b - 1");
    expect(g.promotionModeAt(sq("6b"), sq("6a"))).toBe("forced");
    expect(g.needsPromotion(sq("6b"), sq("6a"))).toBe(false);
    expect(g.promotionModeAt(sq("5d"), sq("5c"))).toBe("optional");
    expect(g.needsPromotion(sq("5d"), sq("5c"))).toBe(true);
    expect(g.promotionModeAt(sq("4e"), sq("4d"))).toBe("none");

    // Unpromoted pawn to rank a must be rejected
    expect(g.play(mv("6b6a"), "r")).toEqual({ ok: false, error: "illegal" });
    expect(whyIllegalShogi(g.board, g.hands, "r", mv("6b6a"))).toBe(
      "must_promote"
    );
    // Promoted pawn to rank a succeeds
    expect(g.play(mv("6b6a+"), "r").ok).toBe(true);
    expect(at(g.board, sq("6a"))?.type).toBe("+P");
  });

  it("forces knight promotion on last two ranks and allows leaving enemy camp to promote", () => {
    // Knight on 5d -> 4b (rank b = forced for Sente!)
    const g1 = new ShogiGame("k8/9/9/4N4/9/9/9/9/8K b - 1");
    expect(g1.promotionModeAt(sq("5d"), sq("4b"))).toBe("forced");
    expect(g1.play(mv("5d4b"), "r").ok).toBe(false);
    expect(g1.play(mv("5d4b+"), "r").ok).toBe(true);

    // Silver inside enemy camp (5c) leaving to 4d can still optionally promote!
    const g2 = new ShogiGame("k8/9/4S4/9/9/9/9/9/8K b - 1");
    expect(g2.promotionModeAt(sq("5c"), sq("4d"))).toBe("optional");
    expect(g2.play(mv("5c4d+"), "r").ok).toBe(true);
    expect(at(g2.board, sq("4d"))?.type).toBe("+S");
  });

  it("unpromotes captured promoted pieces into the capturer's hand", () => {
    const g = new ShogiGame("k8/9/9/4+r4/4R4/9/9/9/8K b - 1");
    expect(g.hands.r.R).toBe(0);
    const res = g.play(mv("5e5d"), "r");
    expect(res.ok).toBe(true);
    expect(g.hands.r.R).toBe(1);
    expect(res.ok && res.record.captured).toBe("+R");
  });
});

describe("Shogi drops, Nifu, dead-end bans & Uchifuzume", () => {
  it("enforces Nifu (two unpromoted pawns on same file) while allowing Tokin (+P) on file", () => {
    // Sente has unpromoted P on file 5 (5e) and promoted +P on file 4 (4e), plus P in hand
    const g = new ShogiGame("k8/9/9/9/4P+P3/9/9/9/8K b P 1");
    const dropTargets = g.legalDropTargets("P").map(toUsiSquare);
    // File 5 is blocked by Nifu
    expect(dropTargets.includes("5d")).toBe(false);
    expect(whyIllegalShogi(g.board, g.hands, "r", mv("P*5d"))).toBe("nifu");
    // File 4 has only +P (Tokin), so P*4d is LEGAL!
    expect(dropTargets.includes("4d")).toBe(true);
    // Rank a (dead-end) is forbidden for P drop
    expect(dropTargets.includes("4a")).toBe(false);
    expect(whyIllegalShogi(g.board, g.hands, "r", mv("P*4a"))).toBe(
      "drop_dead_square"
    );
  });

  it("forbids dead-end drops for Lance (rank a) and Knight (ranks a & b)", () => {
    const g = new ShogiGame("k8/9/9/9/9/9/9/9/8K b LN 1");
    expect(whyIllegalShogi(g.board, g.hands, "r", mv("L*5a"))).toBe(
      "drop_dead_square"
    );
    expect(isLegalShogiMove(g.board, g.hands, "r", mv("L*5b"))).toBe(true);
    expect(whyIllegalShogi(g.board, g.hands, "r", mv("N*5a"))).toBe(
      "drop_dead_square"
    );
    expect(whyIllegalShogi(g.board, g.hands, "r", mv("N*5b"))).toBe(
      "drop_dead_square"
    );
    expect(isLegalShogiMove(g.board, g.hands, "r", mv("N*5c"))).toBe(true);
  });

  it("handles all 3 Uchifuzume对照 cases accurately", () => {
    // Case 1: Dropping P at 5b delivers immediate checkmate -> ILLEGAL (Uchifuzume)
    // Gote King at 5a, blocked by own lances at 4a/6a, Sente Gold at 5c defends 5b and covers 4b/6b.
    const uchiSfen = "3lkl3/9/4G4/9/9/9/9/9/4K4 b P 1";
    const g1 = new ShogiGame(uchiSfen);
    expect(isLegalShogiMove(g1.board, g1.hands, "r", mv("P*5b"))).toBe(false);
    expect(g1.legalDropTargets("P").map(toUsiSquare)).not.toContain("5b");
    expect(whyIllegalShogi(g1.board, g1.hands, "r", mv("P*5b"))).toBe(
      "uchifuzume"
    );
    expect(g1.play(mv("P*5b"), "r")).toEqual({ ok: false, error: "illegal" });

    // Case 2a: Dropping P at 5b gives check, NOT checkmate (Gote king can flee to 4a) -> LEGAL
    const checkOnlySfen = "3lk4/9/4G4/9/9/9/9/9/4K4 b P 1";
    const g2 = new ShogiGame(checkOnlySfen);
    expect(isLegalShogiMove(g2.board, g2.hands, "r", mv("P*5b"))).toBe(true);
    expect(g2.legalDropTargets("P").map(toUsiSquare)).toContain("5b");

    // Case 2b: Dropping P at 5b gives check, Gote rook at 2b can capture 5b -> LEGAL
    const rookCapturesSfen = "3lkl3/7r1/4G4/9/9/9/9/9/4K4 b P 1";
    const g2b = new ShogiGame(rookCapturesSfen);
    expect(isLegalShogiMove(g2b.board, g2b.hands, "r", mv("P*5b"))).toBe(true);

    // Case 2c: Gote rook at 2b is PINNED to King? No, rook on rank b isn't pinned;
    // try a Gote gold at 4b pinned by Sente rook at 1a? Even simpler: Sente rook at 1b pins Gote silver at 4b?
    // Test pinned defender: Gote King at 5a, Sente Rook at 9a? No, diagonal pin:
    // Gote King 5a, Gote Gold 4b, Sente Bishop 3c -> Gold at 4b CANNOT capture P*5b because it exposes King at 5a to Bishop at 3c!
    // And 6a has l, 4a has l, 5c has G (defending 5b and 6b), so P*5b IS Uchifuzume!
    const pinnedSfen = "3lkl3/5g3/4G1B2/9/9/9/9/9/4K4 b P 1";
    const gPinned = new ShogiGame(pinnedSfen);
    expect(
      isLegalShogiMove(gPinned.board, gPinned.hands, "r", mv("P*5b"))
    ).toBe(false);
    expect(whyIllegalShogi(gPinned.board, gPinned.hands, "r", mv("P*5b"))).toBe(
      "uchifuzume"
    );

    // Case 3: Pushing a board pawn 5c->5b for immediate checkmate (突步诘) -> LEGAL!
    // Sente Golds at 6c and 4c defend 5b and cover 6b/4b; Gote lances at 6a/4a block king.
    const pushMateSfen = "3lkl3/9/3GPG3/9/9/9/9/9/4K4 b - 1";
    const g3 = new ShogiGame(pushMateSfen);
    const res = g3.play(mv("5c5b"), "r");
    expect(res.ok).toBe(true);
    expect(g3.over).toBe(true);
    expect(g3.result).toBe("r");
    expect(g3.reason).toBe("checkmate");
  });
});

describe("Shogi endgames: checkmate, stalemate, Sennichite, perpetual check & move limit", () => {
  it("detects checkmate on drop (head-gold mate)", () => {
    const g = new ShogiGame("4k4/9/4P4/9/9/9/9/9/4K4 b G 1");
    const res = g.play(mv("G*5b"), "r");
    expect(res.ok).toBe(true);
    expect(g.over).toBe(true);
    expect(g.result).toBe("r");
    expect(g.reason).toBe("checkmate");
  });

  it("treats stalemate (no legal moves, not in check) as a loss", () => {
    // Gote King at 1a, not in check, but 1b and 2a and 2b are all attacked by Sente Rook at 2c & Gold at 1c?
    // Simpler: Gote King at 1a, Sente Rook at 9b (covers 1b, 2b), Sente Rook at 2i (covers 2a, 2b).
    // 1a is NOT attacked! Gote has no legal moves -> stalemate loss.
    const g = new ShogiGame("8k/R8/9/9/9/9/9/9/4K2R1 w - 1");
    expect(g.inCheck).toBe(false);
    expect(hasAnyLegalShogiMove(g.board, g.hands, "b")).toBe(false);
    expect(g.over).toBe(true);
    expect(g.result).toBe("r");
    expect(g.reason).toBe("stalemate");
  });

  it("detects 4-fold Sennichite draw (including hands & turn)", () => {
    const g = new ShogiGame();
    // Repeat initial position 4 times: 2h3h, 8b7b, 3h2h, 7b8b (×3 cycles = 4th occurrence)
    const cycle = ["2h3h", "8b7b", "3h2h", "7b8b"];
    for (let c = 0; c < 3; c++) {
      for (const usi of cycle) {
        expect(g.over).toBe(false);
        const res = g.play(mv(usi), g.turn);
        expect(res.ok).toBe(true);
      }
    }
    expect(g.over).toBe(true);
    expect(g.result).toBe("draw");
    expect(g.reason).toBe("repetition");
  });

  it("does NOT trigger Sennichite when board is identical but hands differ", () => {
    // Compare shogiPositionKey: same board + turn, different hands -> different keys
    const p1 = parseSfen("4k4/9/9/9/9/9/9/9/4K4 b P 1");
    const p2 = parseSfen("4k4/9/9/9/9/9/9/9/4K4 b p 1");
    expect(toSfen(p1.board, p1.hands, p1.turn, 1)).not.toBe(
      toSfen(p2.board, p2.hands, p2.turn, 1)
    );
    // In a live game: repeat board 3 times with empty hands, then capture changes hands -> not 4th occurrence
    const g = new ShogiGame("4k4/9/4p4/9/4R4/9/9/9/4K4 b - 1");
    // Cycle 1 & 2 (total 3 occurrences of start)
    for (let c = 0; c < 2; c++) {
      expect(g.play(mv("5e4e"), "r").ok).toBe(true);
      expect(g.play(mv("5a6a"), "b").ok).toBe(true);
      expect(g.play(mv("4e5e"), "r").ok).toBe(true);
      expect(g.play(mv("6a5a"), "b").ok).toBe(true);
    }
    expect(g.over).toBe(false);
    // Now Sente captures pawn 5c -> hands change!
    expect(g.play(mv("5e5c"), "r").ok).toBe(true);
    expect(g.hands.r.P).toBe(1);
    expect(g.over).toBe(false);
  });

  it("detects Perpetual Check Sennichite as a loss for the checking side", () => {
    // Sente Rook at 5c repeatedly checks Gote King oscillating between 5a and 4a
    // Gote King 5a, Sente Rook 5c, Sente Gold 3b (blocks 4b, 3a? No, keep 5a/4a open and 6a/5b/4b blocked)
    // Gote King 5a, Gote lances at 6a and 3a, Sente Gold at 5d? Simpler:
    // Gote King 5a, Sente Rook 5c (checks!), Gote King 4a, Sente Rook 4c (checks!), Gote King 5a, Sente Rook 5c (checks!)...
    const pc = new ShogiGame("4k4/9/4R4/9/9/9/9/9/4K4 w - 1");
    const seq = ["5a4a", "5c4c", "4a5a", "4c5c"];
    for (let c = 0; c < 3; c++) {
      for (const usi of seq) {
        expect(pc.over).toBe(false);
        const res = pc.play(mv(usi), pc.turn);
        expect(res.ok).toBe(true);
      }
    }
    expect(pc.over).toBe(true);
    expect(pc.result).toBe("b"); // Sente perpetually checked -> Gote wins!
    expect(pc.reason).toBe("perpetual_check");
  });

  it("draws at 256-ply move limit", () => {
    // Two kings + rooks shuffling without 4-fold repetition
    const g = new ShogiGame("k8/9/9/9/9/9/9/9/8K b - 1");
    // Move kings along a long non-repeating path
    let ply = 0;
    while (!g.over && ply < SHOGI_MOVE_LIMIT + 5) {
      const legal = legalShogiMoves(g.board, g.hands, g.turn);
      // Pick a move that avoids immediate repetition if possible
      const pick = legal[(ply * 7 + 3) % legal.length]!;
      const res = g.play(pick, g.turn);
      expect(res.ok).toBe(true);
      ply++;
    }
    expect(g.over).toBe(true);
    expect(g.result).toBe("draw");
    expect(["repetition", "move_limit"]).toContain(g.reason);
  });

  it("validates positions and exposes notation & piece labels via variant facade", () => {
    const g = createGame("shogi");
    expect(g.variant).toBe("shogi");
    const res = g.play(mv("7g7f"), "r");
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(moveText("shogi", res.record, "en")).toBe("P-7f");
      expect(moveText("shogi", res.record, "zh")).toBe("☗7六歩");
    }
    expect(pieceLabel("shogi", "r", "K")).toBe("玉");
    expect(pieceLabel("shogi", "b", "K")).toBe("王");
    expect(pieceLabel("shogi", "r", "+P")).toBe("と");

    // Invalid SFEN: missing king
    expect(() => new ShogiGame("9/9/9/9/9/9/9/9/4K4 b - 1")).toThrow();
    // Invalid SFEN: Nifu on initial position
    const bad = parseSfen("4k4/9/9/4P4/4P4/9/9/9/4K4 b - 1");
    expect(shogiPositionProblems(bad.board, bad.hands, bad.turn)).toContain(
      "nifu_r_file_5"
    );
  });
});

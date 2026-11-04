import { beforeEach, describe, expect, it } from "vite-plus/test";
import type { Move, Variant } from "@papergenerals/game";
import {
  type AiGameState,
  aiGameKey,
  aiGameOver,
  aiStartTurn,
  firstMover,
  moverOf,
  clearAiGame,
  DEFAULT_AI_SETTINGS,
  loadAiGame,
  loadAiSettings,
  migrateLegacyAiGame,
  newAiGame,
  parseAiGame,
  pausedAiGame,
  saveAiGame,
  saveAiSettings,
  unfinishedAiGames,
} from "../ai-game";
import {
  type MemoryStorage,
  useDeniedStorage,
  useMemoryStorage,
} from "../../test/memory-storage";

let storage: MemoryStorage;
beforeEach(() => {
  storage = useMemoryStorage();
});

const mv = (fx: number, fy: number, tx: number, ty: number): Move => ({
  from: [fx, fy],
  to: [tx, ty],
});
// 炮二平五 马8进7
const XIANGQI_MOVES = [mv(7, 2, 4, 2), mv(7, 9, 6, 7)];
// 1. e4 e5 2. Nf3
const CHESS_MOVES = [mv(4, 1, 4, 3), mv(4, 6, 4, 4), mv(6, 0, 5, 2)];
// Fool's mate: f3 e5 g4 Qh4#
const FOOLS_MATE = [
  mv(5, 1, 5, 2),
  mv(4, 6, 4, 4),
  mv(6, 1, 6, 3),
  mv(3, 7, 7, 3),
];

function game(
  variant: Variant,
  moves: Move[],
  extra: Partial<AiGameState> = {}
): AiGameState {
  return {
    ...newAiGame({ ...DEFAULT_AI_SETTINGS, variant }),
    moves,
    ...extra,
  };
}

/** The old single save: no `variant` (xiangqi), no `savedAt`. */
function legacyXiangqi(moves = XIANGQI_MOVES) {
  const {
    variant: _variant,
    savedAt: _savedAt,
    ...old
  } = game("xiangqi", moves);
  return old;
}

describe("ai-game saves per variant", () => {
  it("keeps one save per variant", () => {
    const xq = game("xiangqi", XIANGQI_MOVES);
    const ch = game("chess", CHESS_MOVES);
    saveAiGame(xq);
    saveAiGame(ch);
    expect(storage.keys()).toEqual(["pg-ai-game:chess", "pg-ai-game:xiangqi"]);
    expect(loadAiGame("xiangqi")?.id).toBe(xq.id);
    expect(loadAiGame("xiangqi")?.moves).toEqual(XIANGQI_MOVES);
    expect(loadAiGame("chess")?.id).toBe(ch.id);
    expect(loadAiGame("chess")?.variant).toBe("chess");
    // A new game of one variant replaces only that variant's save.
    const ch2 = game("chess", []);
    saveAiGame(ch2);
    expect(loadAiGame("chess")?.id).toBe(ch2.id);
    expect(loadAiGame("xiangqi")?.id).toBe(xq.id);
    clearAiGame("chess");
    expect(loadAiGame("chess")).toBeNull();
    expect(loadAiGame("xiangqi")?.id).toBe(xq.id);
  });

  it("stamps savedAt and lists unfinished games, last played first", async () => {
    saveAiGame(game("xiangqi", XIANGQI_MOVES));
    await new Promise((r) => setTimeout(r, 5));
    saveAiGame(game("chess", CHESS_MOVES));
    expect(loadAiGame("chess")!.savedAt).toBeGreaterThan(
      loadAiGame("xiangqi")!.savedAt!
    );
    expect(unfinishedAiGames().map((g) => g.variant)).toEqual([
      "chess",
      "xiangqi",
    ]);
    await new Promise((r) => setTimeout(r, 5));
    saveAiGame(loadAiGame("xiangqi")!);
    expect(unfinishedAiGames().map((g) => g.variant)).toEqual([
      "xiangqi",
      "chess",
    ]);
  });

  it("leaves finished games out of 「继续上一盘」", () => {
    saveAiGame(game("chess", FOOLS_MATE));
    saveAiGame(
      game("xiangqi", XIANGQI_MOVES, {
        ended: { result: "b", reason: "resign" },
      })
    );
    expect(aiGameOver(loadAiGame("chess")!)).toBe(true);
    expect(aiGameOver(loadAiGame("xiangqi")!)).toBe(true);
    expect(unfinishedAiGames()).toEqual([]);
    // Still loadable (a refresh on the result shows it again).
    expect(loadAiGame("chess")?.moves).toHaveLength(4);
    saveAiGame(game("chess", CHESS_MOVES));
    expect(unfinishedAiGames().map((g) => g.variant)).toEqual(["chess"]);
  });

  it("resets the turn's start on load (the clock paused while away)", () => {
    saveAiGame(game("xiangqi", [], { turnStartedAt: 1000 }));
    expect(loadAiGame("xiangqi")!.turnStartedAt).toBeGreaterThan(1000);
  });
});

describe("ai-game legacy save", () => {
  it("moves the old single save to the xiangqi key", () => {
    const old = legacyXiangqi();
    storage.setItem("pg-ai-game", JSON.stringify(old));
    const g = loadAiGame("xiangqi");
    expect(g?.id).toBe(old.id);
    expect(g?.variant).toBe("xiangqi");
    expect(g?.moves).toEqual(XIANGQI_MOVES);
    expect(storage.getItem("pg-ai-game")).toBeNull();
    expect(storage.keys()).toEqual(["pg-ai-game:xiangqi"]);
    expect(unfinishedAiGames().map((x) => x.id)).toEqual([old.id]);
  });

  it("moves an old single chess save to the chess key", () => {
    const ch = game("chess", CHESS_MOVES);
    storage.setItem("pg-ai-game", JSON.stringify(ch));
    expect(loadAiGame("xiangqi")).toBeNull();
    expect(loadAiGame("chess")?.id).toBe(ch.id);
    expect(storage.getItem("pg-ai-game")).toBeNull();
  });

  it("does not overwrite a newer save of the same variant", () => {
    const newer = game("xiangqi", []);
    saveAiGame(newer);
    storage.setItem("pg-ai-game", JSON.stringify(legacyXiangqi()));
    migrateLegacyAiGame();
    expect(loadAiGame("xiangqi")?.id).toBe(newer.id);
    expect(storage.getItem("pg-ai-game")).toBeNull();
  });

  it("drops a broken old save", () => {
    storage.setItem("pg-ai-game", "{not json");
    expect(loadAiGame("xiangqi")).toBeNull();
    expect(storage.getItem("pg-ai-game")).toBeNull();
    expect(storage.keys()).toEqual([]);
  });
});

describe("ai-game broken data", () => {
  const broken: [string, unknown][] = [
    ["not JSON", "{oops"],
    ["null", null],
    ["a number", 42],
    ["wrong version", { ...game("xiangqi", []), v: 2 }],
    ["unknown level", { ...game("xiangqi", []), level: "god" }],
    ["unknown side", { ...game("xiangqi", []), human: "w" }],
    ["moves not a list", { ...game("xiangqi", []), moves: "e4" }],
    ["off-board move", game("xiangqi", [mv(9, 0, 9, 1)])],
    ["illegal move", game("xiangqi", [mv(0, 0, 5, 5)])],
    ["unknown variant", { ...game("xiangqi", []), variant: "go" }],
    [
      "promotion in xiangqi",
      game("xiangqi", [{ ...mv(7, 2, 4, 2), promotion: "Q" }]),
    ],
    ["chess move on a xiangqi save", game("xiangqi", CHESS_MOVES)],
  ];
  it.each(broken)("drops %s", (_name, value) => {
    const raw = typeof value === "string" ? value : JSON.stringify(value);
    expect(parseAiGame(raw)).toBeNull();
    storage.setItem(aiGameKey("xiangqi"), raw);
    expect(loadAiGame("xiangqi")).toBeNull();
    expect(unfinishedAiGames()).toEqual([]);
  });

  it("ignores a save under the wrong variant's key", () => {
    storage.setItem(
      aiGameKey("xiangqi"),
      JSON.stringify(game("chess", CHESS_MOVES))
    );
    expect(loadAiGame("xiangqi")).toBeNull();
    expect(loadAiGame("chess")).toBeNull();
  });

  it("survives storage that throws", () => {
    useDeniedStorage();
    expect(loadAiGame("xiangqi")).toBeNull();
    expect(unfinishedAiGames()).toEqual([]);
    expect(() => saveAiGame(game("chess", []))).not.toThrow();
    expect(() => clearAiGame("chess")).not.toThrow();
  });
});

describe("pausedAiGame", () => {
  it("takes the running turn's time off its clock", () => {
    const g = game("chess", CHESS_MOVES, {
      timeControl: { initialMs: 60_000, incrementMs: 0 },
      clocks: { r: 50_000, b: 40_000 },
      turnStartedAt: 10_000,
    });
    // 3 moves played: Black to move.
    const p = pausedAiGame(g, 25_000);
    expect(p.clocks).toEqual({ r: 50_000, b: 25_000 });
    expect(p.turnStartedAt).toBe(25_000);
    expect(pausedAiGame(g, 99_000).clocks!.b).toBe(0);
  });

  it("leaves untimed and finished games alone", () => {
    const untimed = game("xiangqi", []);
    expect(pausedAiGame(untimed, 5)).toBe(untimed);
    const ended = game("xiangqi", [], {
      clocks: { r: 1, b: 1 },
      ended: { result: "b", reason: "resign" },
    });
    expect(pausedAiGame(ended, 5)).toBe(ended);
  });
});

describe("人机 setup defaults", () => {
  it("is chess the first time", () => {
    expect(DEFAULT_AI_SETTINGS.variant).toBe("chess");
    expect(loadAiSettings().variant).toBe("chess");
  });

  it("keeps the game picked before (also xiangqi)", () => {
    saveAiSettings({ ...DEFAULT_AI_SETTINGS, variant: "xiangqi" });
    expect(loadAiSettings().variant).toBe("xiangqi");
    saveAiSettings({
      ...DEFAULT_AI_SETTINGS,
      variant: "chess",
      level: "expert",
    });
    expect(loadAiSettings()).toMatchObject({
      variant: "chess",
      level: "expert",
    });
  });

  it("settings saved before there were variants were xiangqi", () => {
    storage.setItem(
      "pg-ai-settings",
      JSON.stringify({ level: "novice", side: "b", timeControl: null })
    );
    expect(loadAiSettings()).toMatchObject({
      variant: "xiangqi",
      level: "novice",
    });
  });

  it("falls back to the default on nonsense", () => {
    storage.setItem("pg-ai-settings", '{"level":"godlike"}');
    expect(loadAiSettings().variant).toBe("chess");
    useDeniedStorage();
    expect(loadAiSettings().variant).toBe("chess");
  });
});

// 「从这个局面和电脑接着下」 (content pages → /ai?play=…&fen=…).
// The Opera Game before 17.Rd8# (White to move, mate in one).
const OPERA_17 = "1n2kb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4 w k - 0 17";
// A xiangqi position with Black to move.
const XQ_BLACK = "3ak4/4a4/9/9/9/9/9/9/4R4/3K5 b";

describe("ai-game from a position", () => {
  it("checks the position with the variant's rules", () => {
    expect(aiStartTurn("chess", OPERA_17)).toBe("r");
    expect(aiStartTurn("xiangqi", XQ_BLACK)).toBe("b");
    // malformed, impossible, too long, not a string
    expect(aiStartTurn("chess", "not a fen")).toBeNull();
    expect(aiStartTurn("xiangqi", "9/9/9/9/9/9/9/9/9/9 w")).toBeNull();
    expect(aiStartTurn("chess", `${"8/".repeat(40)}`)).toBeNull();
    expect(aiStartTurn("chess", 42)).toBeNull();
    // already over (checkmate after 17.Rd8#)
    expect(
      aiStartTurn(
        "chess",
        "1n1Rkb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2K5 b k - 1 17"
      )
    ).toBeNull();
  });

  it("starts, saves and replays a game from the position", () => {
    const g = newAiGame(
      { ...DEFAULT_AI_SETTINGS, variant: "chess", side: "b" },
      { fen: OPERA_17, side: "r" }
    );
    expect(g.fen).toBe(OPERA_17);
    expect(g.human).toBe("r");
    expect(g.sideChoice).toBe("r");
    expect(g.moves).toEqual([]);
    // 17.Rd8# ends it.
    const won = { ...g, moves: [mv(3, 0, 3, 7)] };
    expect(aiGameOver(won)).toBe(true);
    saveAiGame(won);
    expect(loadAiGame("chess")?.fen).toBe(OPERA_17);
    expect(unfinishedAiGames()).toEqual([]);
  });

  it("drops a saved game whose position is broken", () => {
    const g = newAiGame(DEFAULT_AI_SETTINGS, { fen: OPERA_17, side: "r" });
    expect(parseAiGame(JSON.stringify(g))?.fen).toBe(OPERA_17);
    expect(parseAiGame(JSON.stringify({ ...g, fen: "rubbish" }))).toBeNull();
    // A move that is illegal from that position.
    expect(
      parseAiGame(JSON.stringify({ ...g, moves: [mv(4, 1, 4, 3)] }))
    ).toBeNull();
  });

  it("knows who moves first (black-first positions)", () => {
    const g = newAiGame(
      { ...DEFAULT_AI_SETTINGS, variant: "xiangqi" },
      { fen: XQ_BLACK, side: "b" }
    );
    expect(firstMover(g)).toBe("b");
    expect(firstMover(newAiGame(DEFAULT_AI_SETTINGS))).toBe("r");
    expect([0, 1, 2].map((i) => moverOf("b", i))).toEqual(["b", "r", "b"]);
  });

  it("pauses the clock of the side to move in a black-first game", () => {
    const g: AiGameState = {
      ...newAiGame(
        {
          ...DEFAULT_AI_SETTINGS,
          variant: "xiangqi",
          timeControl: { initialMs: 60_000, incrementMs: 0 },
        },
        { fen: XQ_BLACK, side: "b" }
      ),
      turnStartedAt: 1000,
    };
    // No moves yet: Black's clock runs.
    const paused = pausedAiGame(g, 11_000);
    expect(paused.clocks).toEqual({ r: 60_000, b: 50_000 });
  });
});

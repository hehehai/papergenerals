import { beforeEach, describe, expect, it } from "vite-plus/test";
import type { Move, Variant } from "@papergenerals/game";
import {
  type AiGameState,
  aiGameKey,
  aiGameOver,
  clearAiGame,
  DEFAULT_AI_SETTINGS,
  loadAiGame,
  migrateLegacyAiGame,
  newAiGame,
  parseAiGame,
  pausedAiGame,
  saveAiGame,
  unfinishedAiGames,
} from "../ai-game";

/** A Map-backed localStorage for Node. */
class MemoryStorage {
  private items = new Map<string, string>();
  get length() {
    return this.items.size;
  }
  getItem(key: string) {
    return this.items.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.items.set(key, String(value));
  }
  removeItem(key: string) {
    this.items.delete(key);
  }
  clear() {
    this.items.clear();
  }
  key(i: number) {
    return [...this.items.keys()][i] ?? null;
  }
  keys() {
    return [...this.items.keys()].sort();
  }
}

let storage: MemoryStorage;
beforeEach(() => {
  storage = new MemoryStorage();
  (globalThis as { localStorage?: unknown }).localStorage = storage;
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
    (globalThis as { localStorage?: unknown }).localStorage = {
      getItem() {
        throw new Error("denied");
      },
      setItem() {
        throw new Error("denied");
      },
      removeItem() {
        throw new Error("denied");
      },
    };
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

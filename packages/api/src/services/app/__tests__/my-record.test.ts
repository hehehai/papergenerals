import { createDb } from "@papergenerals/db";
import { migrate, sqliteD1 } from "@papergenerals/db/testing/sqlite-d1";
import { describe, expect, it } from "vite-plus/test";
import { myRecord } from "../my-record";

function setup() {
  const d1 = sqliteD1();
  migrate(d1.sqlite);
  for (const id of ["me", "foe", "pal"])
    d1.sqlite
      .prepare("insert into user (id, name, email) values (?, ?, ?)")
      .run(id, id, `${id}@example.com`);
  let n = 0;
  const game = (g: {
    red: string | null;
    black: string | null;
    result: "r" | "b" | "draw";
    reason?: string;
    rc?: 0 | 1;
    bc?: 0 | 1;
    why?: string | null;
    variant?: string;
  }) =>
    d1.sqlite
      .prepare(
        `insert into games (id, variant, room_code, red_user_id, black_user_id, red_name, black_name, result, reason, ply_count, started_at, ended_at, red_counted, black_counted, uncounted_reason)
         values (?, ?, 'ABCD', ?, ?, ?, ?, ?, ?, 40, 0, ?, ?, ?, ?)`
      )
      .run(
        `g${++n}`,
        g.variant ?? "chess",
        g.red,
        g.black,
        g.red ?? "游客",
        g.black ?? "游客",
        g.result,
        g.reason ?? "checkmate",
        n * 1000,
        g.rc ?? 1,
        g.bc ?? 1,
        g.why ?? null
      );
  return { db: createDb(d1 as unknown as D1Database), game };
}

describe("战绩 with 计不计入胜率 (G1 phase 3)", () => {
  it("counts only what counts for me; guests apart; each game says why", async () => {
    const { db, game } = setup();
    game({ red: "me", black: "foe", result: "r" }); // counted win
    game({ red: "foe", black: "me", result: "r" }); // counted loss
    game({ red: "me", black: "pal", result: "draw" }); // counted draw
    game({ red: "me", black: "foe", result: "r", rc: 0, why: "short" }); // my win, not counted
    game({ red: "foe", black: "me", result: "r", rc: 0, why: "left" }); // my loss (counts), foe's win not
    game({ red: "me", black: null, result: "r", rc: 0, bc: 0, why: "guest" });
    game({ red: null, black: "me", result: "r", rc: 0, bc: 0, why: "guest" });
    game({
      red: "me",
      black: "foe",
      result: "draw",
      reason: "both_left",
      rc: 0,
      bc: 0,
      why: "void",
    });
    game({ red: "me", black: "foe", result: "r", variant: "xiangqi" }); // other variant
    const r = await myRecord(db, "me", "chess");
    expect(r).toMatchObject({
      games: 8,
      wins: 1,
      losses: 2,
      draws: 1,
      winRate: 0.25,
      uncounted: 2, // short + void
      guest: { games: 2, wins: 1, losses: 1, draws: 0 },
    });
    const byReason = Object.fromEntries(
      r.recent.map((g) => [g.reason + g.result + g.side, g])
    );
    expect(r.recent).toHaveLength(8);
    expect(r.recent.find((g) => g.uncountedReason === "short")).toMatchObject({
      counted: false,
      side: "r",
      result: "r",
    });
    // the loss after leaving counts for me (foe's win doesn't: not my reason)
    expect(
      r.recent.find((g) => g.side === "b" && g.result === "r" && g.counted)
    ).toBeTruthy();
    expect(Object.keys(byReason).length).toBeGreaterThan(0);
    // all variants
    expect((await myRecord(db, "me")).games).toBe(9);
    // the opponent's view of the "left" game: their win does not count
    const foe = await myRecord(db, "foe", "chess");
    expect(foe.recent.find((g) => g.uncountedReason === "left")).toMatchObject({
      side: "r",
      result: "r",
      counted: false,
    });
  });

  it("nothing counted yet: no win rate", async () => {
    const { db, game } = setup();
    expect((await myRecord(db, "me")).winRate).toBeNull();
    game({ red: "me", black: null, result: "r", rc: 0, bc: 0, why: "guest" });
    expect(await myRecord(db, "me")).toMatchObject({
      games: 1,
      wins: 0,
      winRate: null,
      uncounted: 0,
      guest: { games: 1, wins: 1 },
    });
  });
});

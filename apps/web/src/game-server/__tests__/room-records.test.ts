/**
 * 防刷胜率 in D1 (G1 phase 3) with real SQL (node:sqlite, sqlite-d1.ts):
 * the 0007 migration filling in older games, and what a room writes when a
 * game ends — the pair's games of the day, one browser used by two
 * accounts, only yes / no about networks.
 */
import { avatarFromSeed, normalizeRoomSettings } from "@papergenerals/game";
import { createDb } from "@papergenerals/db";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vite-plus/test";
import { freshRoom, type RoomData, startGame } from "../room-data";
import { pairFacts, recordGame } from "../room-records";
import {
  applyMigration,
  migrate,
  sqliteD1,
} from "@papergenerals/db/testing/sqlite-d1";

const DAY = 24 * 60 * 60_000;
const T = 1_800_000_000_000;

function users(db: DatabaseSync, ...ids: string[]) {
  for (const id of ids)
    db.prepare("insert into user (id, name, email) values (?, ?, ?)").run(
      id,
      id,
      `${id}@example.com`
    );
}

let n = 0;
function oldGame(
  db: DatabaseSync,
  g: {
    red: string | null;
    black: string | null;
    result: "r" | "b" | "draw";
    reason: string;
    ply: number;
    at: number;
  }
) {
  const id = `g${++n}`;
  db.prepare(
    `insert into games (id, room_code, red_user_id, black_user_id, red_name, black_name, result, reason, ply_count, started_at, ended_at)
     values (?, 'ABCD', ?, ?, 'R', 'B', ?, ?, ?, ?, ?)`
  ).run(id, g.red, g.black, g.result, g.reason, g.ply, g.at - 60_000, g.at);
  return id;
}

const row = (db: DatabaseSync, id: string) =>
  db
    .prepare(
      "select red_counted, black_counted, uncounted_reason, same_network, same_device from games where id = ?"
    )
    .get(id) as Record<string, unknown>;

describe("0007: older games filled in", () => {
  it("void, guest, draw, left, short, the pair's 4th game of a day; nothing else guessed", () => {
    const db = new DatabaseSync(":memory:");
    migrate(db, "0007");
    users(db, "ann", "bob", "cat");
    const g = {
      void: oldGame(db, {
        red: "ann",
        black: "bob",
        result: "r",
        reason: "abandon",
        ply: 1,
        at: T,
      }),
      guest: oldGame(db, {
        red: "ann",
        black: null,
        result: "r",
        reason: "checkmate",
        ply: 40,
        at: T,
      }),
      draw: oldGame(db, {
        red: "ann",
        black: "cat",
        result: "draw",
        reason: "agreement",
        ply: 6,
        at: T,
      }),
      left: oldGame(db, {
        red: "cat",
        black: "ann",
        result: "b",
        reason: "abandon",
        ply: 30,
        at: T,
      }),
      short: oldGame(db, {
        red: "cat",
        black: "ann",
        result: "r",
        reason: "resign",
        ply: 18,
        at: T,
      }),
      fair: oldGame(db, {
        red: "cat",
        black: "ann",
        result: "r",
        reason: "resign",
        ply: 19,
        at: T,
      }),
      // ann & bob: one the day before (not counted in the window), then four
      dayBefore: oldGame(db, {
        red: "ann",
        black: "bob",
        result: "r",
        reason: "checkmate",
        ply: 40,
        at: T - DAY - 1,
      }),
      p1: oldGame(db, {
        red: "ann",
        black: "bob",
        result: "r",
        reason: "checkmate",
        ply: 40,
        at: T + 1000,
      }),
      p2: oldGame(db, {
        red: "bob",
        black: "ann",
        result: "r",
        reason: "checkmate",
        ply: 40,
        at: T + 2000,
      }),
      p3: oldGame(db, {
        red: "ann",
        black: "bob",
        result: "draw",
        reason: "agreement",
        ply: 40,
        at: T + 3000,
      }),
      p4: oldGame(db, {
        red: "bob",
        black: "ann",
        result: "b",
        reason: "checkmate",
        ply: 40,
        at: T + 4000,
      }),
    };
    applyMigration(db, "0007");
    const all = (id: string) => row(db, id);
    expect(all(g.void)).toMatchObject({
      red_counted: 0,
      black_counted: 0,
      uncounted_reason: "void",
    });
    expect(all(g.guest)).toMatchObject({
      red_counted: 0,
      black_counted: 0,
      uncounted_reason: "guest",
    });
    expect(all(g.draw)).toMatchObject({
      red_counted: 1,
      black_counted: 1,
      uncounted_reason: null,
    });
    expect(all(g.left)).toMatchObject({
      red_counted: 1,
      black_counted: 0,
      uncounted_reason: "left",
    });
    expect(all(g.short)).toMatchObject({
      red_counted: 0,
      black_counted: 1,
      uncounted_reason: "short",
    });
    expect(all(g.fair)).toMatchObject({
      red_counted: 1,
      black_counted: 1,
      uncounted_reason: null,
    });
    expect(all(g.p1).uncounted_reason).toBeNull();
    expect(all(g.p3).uncounted_reason).toBeNull();
    // the 4th game of the pair within 24 h (the void one does not count as a game)
    expect(all(g.p4)).toMatchObject({
      red_counted: 1,
      black_counted: 0,
      uncounted_reason: "pair_limit",
    });
    // never guessed afterwards
    for (const id of Object.values(g))
      expect(all(id)).toMatchObject({ same_network: 0, same_device: 0 });
  });
});

const acct = (id: string) => ({
  id,
  name: id,
  image: null,
  avatar: avatarFromSeed(id),
  guest: false,
});

function finished(over: Partial<RoomData> = {}, ply = 30): RoomData {
  const d = freshRoom(
    "WXYZ",
    normalizeRoomSettings({
      variant: "xiangqi",
      timeControl: null,
      hostSide: "r",
      allowCustomPieces: true,
      listed: true,
    }),
    "ann",
    T
  );
  d.seats = { r: acct("ann"), b: acct("bob") };
  startGame(d, T);
  d.moves = Array.from({ length: ply }, (_, i) =>
    i % 2 ? { from: [1, 9], to: [2, 7] } : { from: [1, 0], to: [2, 2] }
  ) as RoomData["moves"];
  return Object.assign(d, over);
}

describe("a room's game record (G1 phase 3)", () => {
  function setup() {
    const d1 = sqliteD1();
    migrate(d1.sqlite);
    users(d1.sqlite, "ann", "bob");
    return d1;
  }

  it("a fair game: both count; devices kept as tokens, networks as yes / no", async () => {
    const d1 = setup();
    const d = finished({ devices: { r: "tok-a", b: "tok-b" } });
    const counting = await recordGame(
      d1 as unknown as D1Database,
      d,
      "r",
      "checkmate",
      T + 10_000
    );
    expect(counting).toEqual({ counted: { r: true, b: true }, reason: null });
    const stored = d1.sqlite.prepare("select * from games").get() as Record<
      string,
      unknown
    >;
    expect(stored).toMatchObject({
      red_counted: 1,
      black_counted: 1,
      uncounted_reason: null,
      same_network: 0,
      same_device: 0,
      red_device: "tok-a",
      black_device: "tok-b",
    });
    // no address anywhere
    expect(Object.keys(stored).some((k) => /ip/i.test(k))).toBe(false);
  });

  it("same network: stored as a yes, the winner does not count", async () => {
    const d1 = setup();
    const d = finished({ sameNet: true });
    expect(
      await recordGame(d1 as unknown as D1Database, d, "b", "resign", T)
    ).toEqual({
      counted: { r: true, b: false },
      reason: "same_network",
    });
    expect(
      row(
        d1.sqlite,
        (d1.sqlite.prepare("select id from games").get() as { id: string }).id
      )
    ).toMatchObject({
      same_network: 1,
    });
  });

  it("the pair's games of the last 24 hours: the 4th one does not count for the winner", async () => {
    const d1 = setup();
    for (let i = 0; i < 3; i++)
      await recordGame(
        d1 as unknown as D1Database,
        finished(),
        i % 2 ? "r" : "b",
        "checkmate",
        T + i * 1000
      );
    const orm = createDb(d1 as unknown as D1Database);
    expect(
      (await pairFacts(orm, "bob", "ann", {}, T + 5000)).pairGamesBefore
    ).toBe(3);
    expect(
      (await pairFacts(orm, "ann", "bob", {}, T + DAY + 1500)).pairGamesBefore
    ).toBe(1);
    expect(
      await recordGame(
        d1 as unknown as D1Database,
        finished(),
        "r",
        "checkmate",
        T + 5000
      )
    ).toEqual({
      counted: { r: false, b: true },
      reason: "pair_limit",
    });
    // void games are not games here
    d1.sqlite.exec("update games set uncounted_reason = 'void'");
    expect(
      (await pairFacts(orm, "ann", "bob", {}, T + 6000)).pairGamesBefore
    ).toBe(0);
  });

  it("one browser used by both accounts (now, or before)", async () => {
    const d1 = setup();
    const orm = createDb(d1 as unknown as D1Database);
    expect(
      (await pairFacts(orm, "ann", "bob", { r: "x", b: "x" }, T)).sameDevice
    ).toBe(true);
    expect(
      (await pairFacts(orm, "ann", "bob", { r: "x", b: "y" }, T)).sameDevice
    ).toBe(false);
    expect((await pairFacts(orm, "ann", "bob", {}, T)).sameDevice).toBe(false);
    // bob played from browser "x" before (against someone else)
    users(d1.sqlite, "cat");
    const earlier = finished({ devices: { r: "y", b: "x" } });
    earlier.seats = { r: acct("cat"), b: acct("bob") };
    await recordGame(
      d1 as unknown as D1Database,
      earlier,
      "r",
      "checkmate",
      T - DAY * 30
    );
    // now ann plays from "x" against bob (on "z"): one browser, two accounts
    expect(
      (await pairFacts(orm, "ann", "bob", { r: "x", b: "z" }, T)).sameDevice
    ).toBe(true);
    expect(
      (await pairFacts(orm, "bob", "ann", { r: "z", b: "x" }, T)).sameDevice
    ).toBe(true);
    expect(
      (await pairFacts(orm, "ann", "bob", { r: "q", b: "z" }, T)).sameDevice
    ).toBe(false);
  });

  it("two guests / no move: nothing stored; against a guest: counts for neither", async () => {
    const d1 = setup();
    const guests = finished();
    guests.seats = {
      r: { ...acct("g1"), guest: true },
      b: { ...acct("g2"), guest: true },
    };
    expect(
      await recordGame(d1 as unknown as D1Database, guests, "r", "checkmate", T)
    ).toBeNull();
    expect(
      await recordGame(
        d1 as unknown as D1Database,
        finished({}, 0),
        "draw",
        "aborted",
        T
      )
    ).toBeNull();
    const vsGuest = finished();
    vsGuest.seats.b = { ...acct("g2"), guest: true };
    expect(
      await recordGame(
        d1 as unknown as D1Database,
        vsGuest,
        "r",
        "checkmate",
        T
      )
    ).toEqual({
      counted: { r: false, b: false },
      reason: "guest",
    });
    const stored = d1.sqlite
      .prepare("select red_user_id, black_user_id from games")
      .get();
    expect(stored).toEqual({ red_user_id: "ann", black_user_id: null });
  });
});

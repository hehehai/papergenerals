import { createDb } from "@papergenerals/db";
import { migrate, sqliteD1 } from "@papergenerals/db/testing/sqlite-d1";
import { describe, expect, it } from "vite-plus/test";
import { fairPlayReport } from "../fair-play-report";

const NOW = 1_800_000_000_000;
const DAY = 24 * 60 * 60_000;

describe("可疑对局 (G1 phase 3)", () => {
  it("pairs that play a lot together, accounts on one network / browser; no addresses", async () => {
    const d1 = sqliteD1();
    migrate(d1.sqlite);
    for (const id of ["ann", "bob", "cat", "dan"])
      d1.sqlite
        .prepare("insert into user (id, name, email) values (?, ?, ?)")
        .run(id, id.toUpperCase(), `${id}@example.com`);
    let n = 0;
    const game = (
      red: string | null,
      black: string | null,
      o: {
        ply?: number;
        net?: 0 | 1;
        dev?: 0 | 1;
        why?: string;
        rc?: 0 | 1;
        at?: number;
      } = {}
    ) =>
      d1.sqlite
        .prepare(
          `insert into games (id, room_code, red_user_id, black_user_id, red_name, black_name, result, reason, ply_count, started_at, ended_at, same_network, same_device, uncounted_reason, red_counted)
           values (?, 'ABCD', ?, ?, 'R', 'B', 'r', 'resign', ?, 0, ?, ?, ?, ?, ?)`
        )
        .run(
          `g${++n}`,
          red,
          black,
          o.ply ?? 40,
          o.at ?? NOW - 1000 * n,
          o.net ?? 0,
          o.dev ?? 0,
          o.why ?? null,
          o.rc ?? 1
        );
    // ann & bob: 5 short games, the winner (ann, red) not counted
    for (let i = 0; i < 5; i++)
      game("ann", "bob", { ply: 6, why: "short", rc: 0 });
    // bob vs ann once more, but long ago (outside the 7 days)
    game("bob", "ann", { at: NOW - 30 * DAY });
    // cat & dan: one game on one network
    game("cat", "dan", { net: 1, why: "same_network", rc: 0 });
    // ann & cat: 2 normal games — not listed
    game("ann", "cat");
    game("cat", "ann");
    // against a guest: never a pair
    for (let i = 0; i < 6; i++) game("dan", null, { why: "guest" });
    const r = await fairPlayReport(createDb(d1 as unknown as D1Database), {
      now: NOW,
    });
    expect(r.pairs).toHaveLength(2);
    expect(r.pairs[0]).toMatchObject({
      a: { id: "cat", name: "CAT" },
      b: { id: "dan", name: "DAN" },
      games: 1,
      sameNetwork: 1,
    });
    expect(r.pairs[1]).toMatchObject({
      a: { id: "ann" },
      b: { id: "bob" },
      games: 5,
      short: 5,
      uncounted: 5,
      sameNetwork: 0,
    });
    expect(r.accounts.map((a) => a.user.id).sort()).toEqual(["cat", "dan"]);
    expect(r.accounts.find((a) => a.user.id === "cat")).toMatchObject({
      games: 3,
      sameNetwork: 1,
      uncountedWins: 1,
    });
    expect(JSON.stringify(r)).not.toMatch(/\d+\.\d+\.\d+\.\d+/);
  });
});

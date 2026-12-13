/**
 * 「正在对局」 (观战 W3): which rooms are listed, the write throttle, and
 * the list endpoint (filters, stale rows, no ids, the edge cache key, the
 * per-IP limit).
 */
import { describe, expect, it } from "vite-plus/test";
import {
  avatarFromSeed,
  type LiveGame,
  type LiveGamesFilter,
  roomSettingsSchema,
  serializeAvatar,
  SPECTATOR_LIMIT,
} from "@papergenerals/game";
import type { LiveGameRow } from "@papergenerals/db/schema/rooms";
import { DatabaseSync } from "node:sqlite";
import { migrate, sqliteD1 } from "@papergenerals/db/testing/sqlite-d1";
import {
  hasRecentProgress,
  LIVE_ACTIVE_WINDOW_MS,
  LIVE_KEY_GAP_MS,
  LIVE_POSITION_GAP_MS,
  LIVE_POSITION_GRACE_MS,
  LIVE_REFRESH_MS,
  type LiveRecord,
  liveRow,
  type LiveView,
  planLive,
  removed,
  written,
} from "../live-games";
import {
  handleLiveGamesRequest,
  liveCacheKey,
  queryLiveGames,
  liveFilterOf,
  type LiveListDeps,
  toLiveGame,
} from "../live-list";
import { freshRoom, type RoomData, startGame } from "../room-data";
import { who } from "./room-harness";

const T0 = 1_800_000_000_000;

function playing(settings: Record<string, unknown> = {}): RoomData {
  const d = freshRoom(
    "ABCD",
    roomSettingsSchema.parse({ timeControl: null, ...settings }),
    "guest:host",
    T0
  );
  d.seats.r = who("host");
  d.seats.b = who("bob");
  startGame(d, T0);
  return d;
}

const view = (over: Partial<LiveView> = {}): LiveView => ({
  board: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR",
  lastMove: "",
  ply: 0,
  turn: "r",
  spectators: 0,
  vacant: 0,
  someoneHere: true,
  ...over,
});

describe("liveRow: who is listed", () => {
  it("skips reading the board and connections when listing is impossible", () => {
    const unused = () => {
      throw new Error("unexpected live view");
    };
    expect(liveRow(playing({ listed: false }), unused, T0)).toBeNull();
    expect(liveRow(playing({ allowSpectators: false }), unused, T0)).toBeNull();
    expect(
      liveRow(playing(), unused, T0 + LIVE_ACTIVE_WINDOW_MS + 1)
    ).toBeNull();
    const d = playing();
    d.status = "waiting";
    expect(liveRow(d, unused, T0)).toBeNull();
    expect(liveRow(playing(), view, T0)).toEqual(
      liveRow(playing(), view(), T0)
    );
  });

  it("lists a public game that lets spectators in", () => {
    const row = liveRow(playing(), view())!;
    expect(row.status).toBe("playing");
    expect(row.players.r?.name).toBe("HOST");
    expect(row.players.b?.name).toBe("BOB");
    expect(row.vacant).toBe(false);
    expect(row.startedAt).toBe(T0);
  });

  it("leaves out private rooms and rooms closed to spectators", () => {
    expect(liveRow(playing({ listed: false }), view())).toBeNull();
    expect(liveRow(playing({ allowSpectators: false }), view())).toBeNull();
  });

  it("leaves out waiting rooms (they are in 「等人中」)", () => {
    const d = freshRoom("ABCD", roomSettingsSchema.parse({}), "guest:host", T0);
    d.seats.r = who("host");
    expect(liveRow(d, view())).toBeNull();
  });

  it("after the game: only with a free seat and somebody still there", () => {
    const d = playing();
    d.status = "ended";
    expect(liveRow(d, view())).toBeNull();
    expect(liveRow(d, view({ vacant: 1, someoneHere: false }))).toBeNull();
    const row = liveRow(d, view({ vacant: 1 }))!;
    expect(row.status).toBe("ended");
    expect(row.vacant).toBe(true);
  });

  it("carries no ids", () => {
    const row = liveRow(playing(), view());
    expect(JSON.stringify(row)).not.toContain("guest:");
  });
});

describe("liveRow: a game with no progress is not listed", () => {
  const H = 60 * 60_000;

  it("playing: listed while its last move (or start) is within 2 hours", () => {
    const d = playing(); // started at T0, nobody moved yet
    expect(hasRecentProgress(T0, T0 + LIVE_ACTIVE_WINDOW_MS)).toBe(true);
    expect(liveRow(d, view(), T0 + LIVE_ACTIVE_WINDOW_MS)).not.toBeNull();
    expect(liveRow(d, view(), T0 + LIVE_ACTIVE_WINDOW_MS + 1)).toBeNull();
  });

  it("a move restarts the window (turnSince = the last move)", () => {
    const d = playing();
    d.moves.push({ from: { x: 0, y: 0 }, to: { x: 0, y: 1 } } as never);
    d.turnSince = T0 + 3 * H;
    expect(liveRow(d, view({ ply: 1 }), T0 + 4 * H)).not.toBeNull();
    expect(liveRow(d, view({ ply: 1 }), T0 + 5 * H + 1)).toBeNull();
  });

  it("a game voided by the idle rule is not listed after the end", () => {
    const d = playing();
    d.status = "ended";
    d.idleVoided = true;
    expect(liveRow(d, view({ vacant: 1 }), T0 + H)).toBeNull();
  });

  it("timed games too; ended rows keep their own rule", () => {
    const timed = playing({
      timeControl: { initialMs: 600_000, incrementMs: 0 },
    });
    expect(liveRow(timed, view(), T0 + 3 * H)).toBeNull();
    const ended = playing();
    ended.status = "ended";
    expect(liveRow(ended, view({ vacant: 1 }), T0 + 30 * H)?.status).toBe(
      "ended"
    );
  });
});

describe("queryLiveGames: unmoved games left out (real SQL)", () => {
  const NOW = T0 + 30 * 60 * 60_000;
  const H = 60 * 60_000;

  function insert(
    sql: DatabaseSync,
    r: {
      code: string;
      status?: string;
      ply?: number;
      startedAgo: number;
      updatedAgo?: number;
      variant?: string;
    }
  ) {
    sql
      .prepare(
        `insert into live_games (code, variant, status, board, ply, turn, spectators,
          vacant, started_at, updated_at) values (?, ?, ?, '', ?, 'r', 1, 0, ?, ?)`
      )
      .run(
        r.code,
        r.variant ?? "chess",
        r.status ?? "playing",
        r.ply ?? 0,
        NOW - r.startedAgo,
        NOW - (r.updatedAgo ?? 60_000)
      );
  }

  it("a 25-hour game with no first move is hidden; the others are not", async () => {
    const d1 = sqliteD1();
    migrate(d1.sqlite);
    const sql = d1.sqlite;
    insert(sql, { code: "NW4H", startedAgo: 25 * H }); // the zombie row
    insert(sql, { code: "FRSH", startedAgo: H / 2 }); // just started
    insert(sql, { code: "MVGE", ply: 7, startedAgo: 25 * H }); // long game, moving
    insert(sql, { code: "ENDD", status: "ended", startedAgo: 25 * H });
    insert(sql, {
      code: "XQZG",
      variant: "xiangqi",
      ply: 3,
      startedAgo: 25 * H,
    });
    insert(sql, { code: "LDYK", startedAgo: 25 * H, updatedAgo: 40 * 60_000 });
    const db = d1 as unknown as D1Database;
    const codes = async (filter: LiveGamesFilter) =>
      (await queryLiveGames(db, filter, NOW)).map((g) => g.code).sort();
    expect(await codes("all")).toEqual(["ENDD", "FRSH", "MVGE", "XQZG"]);
    expect(await codes("chess")).toEqual(["ENDD", "FRSH", "MVGE"]);
    expect(await codes("xiangqi")).toEqual(["XQZG"]);
  });
});

describe("planLive: the write throttle", () => {
  const d = playing();
  const at = (ply: number, spectators = 0, board = `pos${ply}`) =>
    liveRow(d, view({ ply, board, spectators }))!;

  it("lists right away, then the position at most every 30 s", () => {
    let rec: LiveRecord | undefined;
    let writes = 0;
    let now = T0;
    const step = (ply: number) => {
      const row = at(ply);
      const plan = planLive(rec, row, now);
      if (plan.kind === "write") {
        writes++;
        rec = written(row, now);
      } else if (plan.kind === "wait") rec = { ...rec!, due: plan.due };
      return plan;
    };
    expect(step(0).kind).toBe("write"); // game start
    // a move every 2 s for 29 s: no write; the alarm would write at
    // T0 + 30 s + the grace period (C1 3A)
    const due = T0 + LIVE_POSITION_GAP_MS + LIVE_POSITION_GRACE_MS;
    for (let ply = 1; ply <= 14; ply++) {
      now = T0 + ply * 2000;
      const plan = step(ply);
      expect(plan).toEqual({ kind: "wait", due });
    }
    expect(writes).toBe(1);
    // the next move after 30 s writes it (no alarm needed)…
    now = T0 + LIVE_POSITION_GAP_MS + 2000;
    expect(step(15).kind).toBe("write");
    expect(writes).toBe(2);
    expect(rec!.pos).toContain("pos15");
    // …and in a long think, the alarm at the end of the grace period
    const t1 = now;
    now = t1 + 5000;
    expect(step(16)).toEqual({
      kind: "wait",
      due: t1 + LIVE_POSITION_GAP_MS + LIVE_POSITION_GRACE_MS,
    });
    now = t1 + LIVE_POSITION_GAP_MS - 1;
    expect(step(16).kind).toBe("wait");
    now = t1 + LIVE_POSITION_GAP_MS + LIVE_POSITION_GRACE_MS;
    expect(step(16).kind).toBe("write");
    expect(writes).toBe(3);
    expect(rec!.pos).toContain("pos16");
  });

  it("key moments: at most every 5 s", () => {
    const rec = written(at(3), T0);
    expect(planLive(rec, at(3, 1), T0 + 1000)).toEqual({
      kind: "wait",
      due: T0 + LIVE_KEY_GAP_MS,
    });
    expect(planLive(rec, at(3, 1), T0 + LIVE_KEY_GAP_MS).kind).toBe("write");
    // a seat that became free after the game: listed again right away
    const ended = { ...d, status: "ended" as const };
    const free = liveRow(ended, view({ vacant: 1, ply: 3, board: "pos3" }))!;
    expect(planLive(removed(T0), free, T0 + 1).kind).toBe("write");
    // the spectators of a game on, then the game over with a free seat: key
    expect(planLive(rec, free, T0 + 1000).kind).toBe("wait");
  });

  it("removes right away when the game ends", () => {
    const rec = written(at(3), T0);
    expect(planLive(rec, null, T0 + 1)).toEqual({ kind: "remove" });
    expect(planLive(removed(T0 + 1), null, T0 + 2)).toEqual({ kind: "none" });
    expect(planLive(undefined, null, T0)).toEqual({ kind: "none" });
  });

  it("refreshes a quiet listed row every 10 minutes", () => {
    const rec = written(at(3), T0);
    expect(rec.due).toBe(T0 + LIVE_REFRESH_MS);
    expect(planLive(rec, at(3), T0 + 60_000)).toEqual({
      kind: "wait",
      due: T0 + LIVE_REFRESH_MS,
    });
    expect(planLive(rec, at(3), T0 + LIVE_REFRESH_MS).kind).toBe("write");
  });
});

// ------------------------------------------------------------ the list

function row(over: Partial<LiveGameRow> = {}): LiveGameRow {
  return {
    code: "ABCD",
    variant: "chess",
    status: "playing",
    redName: "Ann",
    redAvatar: serializeAvatar(avatarFromSeed("a")),
    blackName: "Bo",
    blackAvatar: "not json",
    board: "8/8/8/8/8/8/8/8",
    lastMove: "4143",
    ply: 7,
    turn: "b",
    timeControl: "10+5",
    spectators: 3,
    vacant: false,
    startedAt: new Date(T0),
    updatedAt: new Date(T0),
    ...over,
  };
}

describe("the list endpoint", () => {
  it("rows become entries: avatars checked, full at 8, no ids", () => {
    const g = toLiveGame(row({ spectators: SPECTATOR_LIMIT }));
    expect(g.full).toBe(true);
    expect(g.players.r?.avatar).not.toBeNull();
    expect(g.players.b?.avatar).toBeNull(); // bad JSON: no avatar
    expect(Object.keys(g).sort()).toEqual(
      [
        "board",
        "code",
        "full",
        "last",
        "ply",
        "players",
        "spectators",
        "startedAt",
        "status",
        "timeControl",
        "turn",
        "vacant",
        "variant",
      ].sort()
    );
    expect(toLiveGame(row({ spectators: 7 })).full).toBe(false);
  });

  it("filter and cache key: the variant only (not the language, not the person)", () => {
    const u = (q: string) =>
      new URL(`https://papergenerals.com/api/live-games${q}`);
    expect(liveFilterOf(u(""))).toBe("all");
    expect(liveFilterOf(u("?variant=chess"))).toBe("chess");
    expect(liveFilterOf(u("?variant=xiangqi&lang=zh"))).toBe("xiangqi");
    expect(liveFilterOf(u("?variant=checkers"))).toBe("all");
    expect(liveCacheKey("https://papergenerals.com", "chess")).toBe(
      liveCacheKey(
        "https://papergenerals.com",
        liveFilterOf(u("?variant=chess&x=1&locale=en"))
      )
    );
    expect(liveCacheKey("https://x.test", "all")).not.toBe(
      liveCacheKey("https://x.test", "chess")
    );
  });

  function deps(over: Partial<LiveListDeps> = {}) {
    const store = new Map<string, Response>();
    const queries: LiveGamesFilter[] = [];
    const waits: Promise<unknown>[] = [];
    const d: LiveListDeps = {
      cache: {
        match: async (key: RequestInfo | URL) =>
          store.get(String(key))?.clone() as Response | undefined,
        put: async (key: RequestInfo | URL, res: Response) => {
          store.set(String(key), res);
        },
      } as Pick<Cache, "match" | "put">,
      query: async (filter) => {
        queries.push(filter);
        return [toLiveGame(row())] satisfies LiveGame[];
      },
      allow: async () => true,
      waitUntil: (p) => void waits.push(p),
      ...over,
    };
    return { d, store, queries, waits };
  }
  const get = (q = "", ip = "9.9.9.9") =>
    new Request(`https://papergenerals.com/api/live-games${q}`, {
      headers: { "cf-connecting-ip": ip, cookie: "session=secret" },
    });

  it("one D1 query per filter while the cached copy lasts", async () => {
    const { d, queries, waits, store } = deps();
    const a = (await handleLiveGamesRequest(get("?variant=chess"), d))!;
    expect(a.headers.get("x-pg-cache")).toBe("miss");
    await Promise.all(waits);
    const b = (await handleLiveGamesRequest(get("?variant=chess&zh=1"), d))!;
    expect(b.headers.get("x-pg-cache")).toBe("hit");
    expect(await b.json()).toEqual(await a.clone().json());
    await handleLiveGamesRequest(get("?variant=xiangqi"), d);
    expect(queries).toEqual(["chess", "xiangqi"]);
    // the stored copy expires after 15 s at the edge
    const cached = [...store.values()][0]!;
    expect(cached.headers.get("cache-control")).toBe("public, max-age=15");
    expect(cached.headers.get("set-cookie")).toBeNull();
  });

  it("60 a minute per IP: 429 past the limit", async () => {
    const seen: string[] = [];
    const { d, queries } = deps({
      allow: async (ip) => (seen.push(ip), false),
    });
    const res = (await handleLiveGamesRequest(get("", "5.5.5.5"), d))!;
    expect(res.status).toBe(429);
    expect(seen).toEqual(["5.5.5.5"]);
    expect(queries).toEqual([]);
  });

  it("other paths and methods", async () => {
    const { d } = deps();
    expect(
      await handleLiveGamesRequest(new Request("https://x.test/api/rooms"), d)
    ).toBeNull();
    const post = await handleLiveGamesRequest(
      new Request("https://x.test/api/live-games", { method: "POST" }),
      d
    );
    expect(post!.status).toBe(405);
  });

  it("a failing database: 503, nothing cached", async () => {
    const { d, store } = deps({
      query: async () => {
        throw new Error("down");
      },
    });
    const res = (await handleLiveGamesRequest(get(), d))!;
    expect(res.status).toBe(503);
    expect(store.size).toBe(0);
  });
});

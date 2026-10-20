/**
 * A metered fake runtime for cost scenarios (C1, docs/评估-成本.md): the
 * real GameRoom + PlayerRooms and the real D1 writes (room-records.ts)
 * against counting fakes — every billable thing a room does is tallied:
 *
 * - Durable Object requests: Worker → room fetches (WebSocket upgrade,
 *   poll, send, leave), RPC calls (init; PlayerRooms enter / leave /
 *   hosting / host / unhost), alarm invocations, incoming WebSocket
 *   messages (billed 20 : 1), close events; keep-alive pings that the
 *   runtime auto-answers are counted apart.
 * - DO storage: rows written (put, delete, setAlarm, deleteAlarm, every
 *   key of deleteAll) and rows read (get).
 * - D1: statements and rows written / read, per statement kind; the rows
 *   per kind were measured with local D1 (scripts in docs/评估-成本.md §2).
 * - The time a room cannot hibernate because of a pending timer (the
 *   merged emote broadcast), and the D1 / RPC calls it waits for — inputs
 *   of the duration (GB-s) estimate.
 *
 * Scenarios drive it with a virtual clock (`at`): alarms fire when due,
 * like the runtime does.
 */
import { createGame, type Side, type Square } from "@papergenerals/game";
import { vi } from "vite-plus/test";
import { GameRoom } from "../game-room";
import type { Identity } from "../identity";
import { PlayerRooms } from "../player-rooms";
import { CLOSED, FakeCtx, type FakeSocket, roomRequest } from "./room-harness";

export type Tally = Record<string, number>;

export class Meter {
  counts: Tally = {};
  add(key: string, n = 1) {
    this.counts[key] = (this.counts[key] ?? 0) + n;
  }
  get(key: string) {
    return this.counts[key] ?? 0;
  }
  /** The sum of all keys starting with `prefix`. */
  sum(prefix: string) {
    return Object.entries(this.counts)
      .filter(([k]) => k.startsWith(prefix))
      .reduce((s, [, v]) => s + v, 0);
  }
}

/**
 * D1 rows per statement kind, measured with local D1 (`meta.rows_written`
 * / `rows_read`; the same SQLite counters D1 bills): a new row also writes
 * its index entries, an upsert of an existing row the changed index only.
 */
export const D1_ROWS = {
  "live_games insert": { written: 3, read: 0 },
  "live_games update": { written: 2, read: 1 },
  "live_games delete": { written: 1, read: 1 },
  "open_rooms insert": { written: 3, read: 0 },
  "open_rooms update": { written: 2, read: 1 },
  "open_rooms delete": { written: 1, read: 1 },
  "games insert": { written: 5, read: 0 },
} as const;

/** A D1Database good enough for drizzle's writes: counts statements and rows. */
class FakeD1 {
  private rows = new Map<string, Set<string>>();
  constructor(private meter: Meter) {}
  prepare(sql: string) {
    const meter = this.meter;
    const rows = this.rows;
    let params: unknown[] = [];
    const exec = () => {
      const m = /^(insert into|delete from|update|select)\s+"?(\w+)"?/i.exec(
        sql
      );
      const verb = m?.[1]?.toLowerCase() ?? "?";
      const table =
        (verb === "select"
          ? /\sfrom\s+"?(\w+)"?/i.exec(sql)?.[1]
          : m?.[2]) ?? "?";
      const keys = rows.get(table) ?? new Set<string>();
      rows.set(table, keys);
      let kind = `${table} ${verb}`;
      if (verb === "insert into") {
        const key = String(params[0]);
        kind = `${table} ${keys.has(key) ? "update" : "insert"}`;
        keys.add(key);
      } else if (verb === "delete from") {
        const key = String(params.at(-1));
        kind = `${table} delete`;
        if (!keys.delete(key)) kind = `${table} delete (none)`;
      }
      meter.add(`d1.statements`);
      meter.add(`d1.kind.${kind}`);
      const r = D1_ROWS[kind as keyof typeof D1_ROWS];
      if (r) {
        meter.add("d1.rowsWritten", r.written);
        meter.add("d1.rowsRead", r.read);
      }
      return { success: true, meta: {}, results: [] };
    };
    const stmt = {
      bind(...args: unknown[]) {
        params = args;
        return stmt;
      },
      run: async () => exec(),
      all: async () => exec(),
      raw: async () => (exec(), []),
      first: async () => (exec(), null),
    };
    return stmt;
  }
  async batch(stmts: { run(): Promise<unknown> }[]) {
    return Promise.all(stmts.map((s) => s.run()));
  }
}

/** Storage that tallies rows (SQLite-backed DO: one key = one row). */
function meterStorage(ctx: FakeCtx, meter: Meter, who: string) {
  const s = ctx.storage;
  const get = s.get.bind(s);
  const put = s.put.bind(s);
  const del = s.delete.bind(s);
  const deleteAll = s.deleteAll.bind(s);
  const setAlarm = s.setAlarm.bind(s);
  const deleteAlarm = s.deleteAlarm.bind(s);
  s.get = async <T>(key: string) => {
    meter.add(`do.${who}.rowsRead`);
    return get<T>(key);
  };
  s.put = async (key: string, value: unknown) => {
    meter.add(`do.${who}.rowsWritten`);
    meter.add(`do.${who}.put.${key}`);
    return put(key, value);
  };
  s.delete = async (key: string) => {
    meter.add(`do.${who}.rowsWritten`);
    return del(key);
  };
  s.deleteAll = async () => {
    meter.add(`do.${who}.rowsWritten`, Math.max(1, s.map.size));
    return deleteAll();
  };
  s.setAlarm = async (at: number) => {
    meter.add(`do.${who}.rowsWritten`);
    meter.add(`do.${who}.setAlarm`);
    return setAlarm(at);
  };
  s.deleteAlarm = async () => {
    meter.add(`do.${who}.rowsWritten`);
    return deleteAlarm();
  };
}

/**
 * Wrap a Durable Object so every call into it counts as one request of
 * `kind` and waits for its constructor's load (like the runtime).
 */
function metered<T extends object>(
  obj: T,
  ctx: FakeCtx,
  meter: Meter,
  who: string,
  inFlight: { depth: number }
): T {
  return new Proxy(obj, {
    get(target, prop) {
      const value = Reflect.get(target, prop) as unknown;
      if (typeof value !== "function") return value;
      return async (...args: unknown[]) => {
        meter.add(`do.${who}.rpc`);
        meter.add(`do.${who}.rpc.${String(prop)}`);
        // An RPC the caller waits for (its round trip adds to the caller's duration).
        if (inFlight.depth > 0) meter.add("wait.rpc");
        await ctx.ready;
        return (value as (...a: unknown[]) => unknown).apply(target, args);
      };
    },
  });
}

export interface Client {
  identity: Identity;
  ws: FakeSocket | null;
  /** Polling instead of a socket. */
  polls: boolean;
}

/**
 * One room with its PlayerRooms, everything metered. `at(t)` moves the
 * virtual clock to t (ms since the start), firing alarms that are due.
 */
export function costWorld(code = "COST") {
  const meter = new Meter();
  const inFlight = { depth: 0 };
  const env = {} as Env;
  const d1 = new FakeD1(meter);
  const envRecord = env as unknown as Record<string, unknown>;
  envRecord.DB = d1;
  // Count D1 calls a room handler waits for (each a round trip to the D1 primary).
  const prepare = d1.prepare.bind(d1);
  d1.prepare = (sql: string) => {
    if (inFlight.depth > 0) meter.add("wait.d1");
    return prepare(sql);
  };
  const people = new Map<string, { obj: PlayerRooms; ctx: FakeCtx }>();
  envRecord.PLAYER_ROOMS = {
    idFromName: (name: string) => name,
    get: (name: string) => {
      let entry = people.get(name);
      if (!entry) {
        const ctx = new FakeCtx();
        meterStorage(ctx, meter, "players");
        entry = {
          obj: new PlayerRooms(ctx as unknown as DurableObjectState, env),
          ctx,
        };
        people.set(name, entry);
      }
      return metered(entry.obj, entry.ctx, meter, "players", inFlight);
    },
  };

  // Timers a room handler starts keep the object from hibernating until
  // they fire (the merged emote broadcast): their time is billed duration.
  const fakeSetTimeout = globalThis.setTimeout;
  globalThis.setTimeout = ((
    fn: () => void,
    ms?: number,
    ...rest: unknown[]
  ) => {
    if (inFlight.depth > 0) {
      meter.add("wait.timers");
      meter.add("wait.timerMs", ms ?? 0);
    }
    return fakeSetTimeout(fn, ms, ...rest);
  }) as typeof setTimeout;
  const dispose = () => {
    globalThis.setTimeout = fakeSetTimeout;
  };

  const ctx = new FakeCtx();
  meterStorage(ctx, meter, "room");
  const room = new GameRoom(ctx as unknown as DurableObjectState, env);
  const start = Date.now();

  /** Run a room event handler: one billed invocation of `kind`. */
  async function event<T>(kind: string, fn: () => Promise<T>): Promise<T> {
    meter.add(`do.room.event.${kind}`);
    meter.add("do.room.events");
    inFlight.depth++;
    try {
      await ctx.ready;
      return await fn();
    } finally {
      inFlight.depth--;
    }
  }

  /** PlayerRooms alarms that are due (their expiry sweeps). */
  async function playerAlarms(now: number) {
    for (const { obj, ctx: c } of people.values())
      if (c.storage.alarm !== null && c.storage.alarm <= now) {
        c.storage.alarm = null;
        meter.add("do.players.alarm");
        await obj.alarm();
      }
  }

  /** Move the clock to `t` ms after the start; due alarms fire first. */
  async function at(t: number) {
    const target = start + t;
    for (;;) {
      const due = ctx.storage.alarm;
      if (due === null || due > target) break;
      await vi.advanceTimersByTimeAsync(Math.max(0, due - Date.now()));
      ctx.storage.alarm = null;
      await event("alarm", () => room.alarm());
    }
    await vi.advanceTimersByTimeAsync(Math.max(0, target - Date.now()));
    await playerAlarms(target);
  }

  // ------------------------------------------------------------ the Worker side

  /** `createRoom` (the API): PlayerRooms.hosting, GameRoom.init, PlayerRooms.host. */
  async function create(
    host: Identity,
    settings: Parameters<GameRoom["init"]>[1]
  ) {
    meter.add("worker.requests");
    meter.add("worker.api.createRoom");
    const presence = envRecord.PLAYER_ROOMS as {
      get(n: string): PlayerRooms;
    };
    const p = presence.get(`p:${host.id}`);
    await p.hosting();
    meter.add("do.room.rpc");
    await event("rpc", () => room.init(code, settings, host));
    await p.host(code);
  }

  async function connect(
    identity: Identity,
    opts: { watch?: boolean; ip?: string } = {}
  ) {
    meter.add("worker.requests");
    meter.add("worker.ws.upgrade");
    meter.add("do.room.fetch");
    const res = (await event("fetch", () =>
      room.fetch(roomRequest(code, identity, opts))
    )) as Response & { webSocket: FakeSocket | null };
    return res.webSocket?.peer ?? null;
  }

  async function send(ws: FakeSocket, msg: unknown) {
    meter.add("do.room.wsIn");
    await event("ws", () =>
      room.webSocketMessage(ws as unknown as WebSocket, JSON.stringify(msg))
    );
  }

  /** The keep-alive ping: answered by the runtime, the room never wakes. */
  function heartbeat() {
    meter.add("do.room.wsAutoResponse");
  }

  async function close(ws: FakeSocket) {
    ws.readyState = CLOSED;
    meter.add("do.room.wsClose");
    await event("close", () => room.webSocketClose(ws as unknown as WebSocket));
  }

  async function poll(
    identity: Identity,
    opts: { watch?: boolean; ip?: string } = {}
  ) {
    meter.add("worker.requests");
    meter.add("worker.poll.state");
    meter.add("do.room.fetch");
    return event("fetch", () =>
      room.fetch(roomRequest(code, identity, { ...opts, action: "state" }))
    );
  }

  async function post(identity: Identity, msg: unknown) {
    meter.add("worker.requests");
    meter.add("worker.poll.send");
    meter.add("do.room.fetch");
    return event("fetch", () =>
      room.fetch(roomRequest(code, identity, { action: "send", body: msg }))
    );
  }

  /** Outgoing WebSocket messages so far (free, but CPU and bandwidth). */
  function outgoing() {
    return ctx.sockets.reduce((s, ws) => s + ws.sent.length, 0);
  }

  return {
    meter,
    room,
    ctx,
    env,
    people,
    at,
    create,
    connect,
    send,
    heartbeat,
    close,
    poll,
    post,
    outgoing,
    start,
    dispose,
  };
}

/**
 * A deterministic game of `plies` legal moves that is not over (the last
 * player then resigns): random legal moves from a seeded generator, avoiding
 * moves that end the game.
 */
export function scriptedGame(
  variant: "chess" | "xiangqi",
  plies: number,
  seed = 7
) {
  let s = seed;
  const rand = () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  for (let attempt = 0; attempt < 200; attempt++) {
    const game = createGame(variant);
    const moves: { from: Square; to: Square; promotion?: "Q" }[] = [];
    let ok = true;
    while (moves.length < plies) {
      const options: { from: Square; to: Square }[] = [];
      for (let y = 0; y < game.board.length; y++)
        for (let x = 0; x < game.board[y]!.length; x++)
          if (game.ownerAt(x, y) === game.turn)
            for (const to of game.legalTargets([x, y]))
              options.push({ from: [x, y], to });
      if (!options.length) {
        ok = false;
        break;
      }
      const pick = options[Math.floor(rand() * options.length)]!;
      const move = game.needsPromotion(pick.from, pick.to)
        ? { ...pick, promotion: "Q" as const }
        : pick;
      const side: Side = game.turn;
      const res = game.play(move, side);
      if (!res.ok || game.over) {
        ok = false;
        break;
      }
      moves.push(move);
    }
    if (ok) return moves;
  }
  throw new Error("no scripted game");
}

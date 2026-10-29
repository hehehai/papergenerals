/**
 * GameRoom with a fake Durable Object runtime (room-harness.ts): watch
 * links, the spectator cap, kicks and how long they last, 「每人最多 3 个
 * 房间」 through real PlayerRooms objects, 允许观战, message limits and
 * cool-downs, the poll gap, presence vs. full state, older stored rooms.
 */
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

const live = vi.hoisted(() => ({
  writes: [] as { code: string; row: unknown; at: number }[],
  removes: [] as { code: string; at: number }[],
  fail: false,
}));
/** What recordGame was asked to store (G1 phase 3) and what D1 "knows". */
const records = vi.hoisted(() => ({
  games: [] as {
    result: string;
    reason: string;
    ply: number;
    sameNet: boolean;
    devices: Record<string, string>;
    counting: unknown;
  }[],
  facts: { pairGamesBefore: 0, sameDevice: false },
}));
vi.mock("../room-records", async () => {
  const { roomCounting } =
    await vi.importActual<typeof import("../room-data")>("../room-data");
  return {
    recordGame: async (
      _db: unknown,
      d: import("../room-data").RoomData,
      result: import("@papergenerals/game").GameResult,
      reason: import("@papergenerals/game").EndReason
    ) => {
      const red = d.seats.r;
      const black = d.seats.b;
      if (!red || !black || (red.guest && black.guest) || !d.moves.length)
        return null;
      const counting = roomCounting(d, result, reason, records.facts);
      records.games.push({
        result,
        reason,
        ply: d.moves.length,
        sameNet: !!d.sameNet,
        devices: { ...d.devices },
        counting,
      });
      return counting;
    },
    syncOpenRoom: async () => {},
    writeLiveGame: async (_db: unknown, code: string, row: unknown) => {
      if (live.fail) throw new Error("D1 down");
      live.writes.push({ code, row: structuredClone(row), at: Date.now() });
    },
    removeLiveGame: async (_db: unknown, code: string) => {
      if (live.fail) throw new Error("D1 down");
      live.removes.push({ code, at: Date.now() });
    },
  };
});
vi.mock("@papergenerals/auth", () => ({ getAuth: () => ({}) }));

import {
  AWAY_END_AFTER_MS,
  type ClientMessage,
  clientMessageSchemaFor,
  RECONNECT_GRACE_MS,
  ROOM_POLL_TIMEOUT_MS,
  normalizeRoomSettings,
  ROOM_DENIED_CLOSE,
  type RoomPollResponse,
  type RoomSettings,
  roomSettingsSchema,
  SPECTATOR_LIMIT,
  STALL_END_AFTER_MS,
} from "@papergenerals/game";
import { forgetServerTextFilter } from "@papergenerals/db/moderation";
import { type Identity, resolveIdentity } from "../identity";
import { GameRoom } from "../game-room";
import { PlayerRooms } from "../player-rooms";
import { PRESENCE_TTL_MS } from "../player-rooms-data";
import { IDLE_VOID_AFTER_MS } from "../room-data";
import { COOLDOWN_MS } from "../room-access";
import {
  CLOSED,
  FakeCtx,
  type FakeSocket,
  installRuntime,
  roomRequest,
  who,
} from "./room-harness";

installRuntime();

/** One world: rooms by code and the PlayerRooms objects they talk to. */
function world() {
  const people = new Map<string, { obj: PlayerRooms; ctx: FakeCtx }>();
  const env = {} as Env;
  const lookup = (name: string) => {
    let entry = people.get(name);
    if (!entry) {
      const ctx = new FakeCtx();
      entry = {
        obj: new PlayerRooms(ctx as unknown as DurableObjectState, env),
        ctx,
      };
      people.set(name, entry);
    }
    const { obj, ctx } = entry;
    // Like the runtime: calls wait for the constructor's load.
    return new Proxy(obj, {
      get(target, prop) {
        const value = Reflect.get(target, prop) as unknown;
        if (typeof value !== "function") return value;
        return async (...args: unknown[]) => {
          await ctx.ready;
          return (value as (...a: unknown[]) => unknown).apply(target, args);
        };
      },
    });
  };
  (env as unknown as Record<string, unknown>).PLAYER_ROOMS = {
    idFromName: (name: string) => name,
    get: lookup,
  };
  const rooms = new Map<string, { room: GameRoom; ctx: FakeCtx }>();
  // PlayerRooms asks rooms whether an old game entry is still on (G1).
  (env as unknown as Record<string, unknown>).GAME_ROOM = {
    idFromName: (code: string) => code,
    get: (code: string) => {
      const r = rooms.get(code);
      if (!r) throw new Error("no such room");
      return r.room;
    },
  };

  async function open(
    code: string,
    host: Identity,
    settings: Partial<RoomSettings> = {}
  ) {
    const ctx = new FakeCtx();
    const room = new GameRoom(ctx as unknown as DurableObjectState, env);
    await ctx.ready;
    await room.init(
      code,
      roomSettingsSchema.parse({ timeControl: null, ...settings }),
      host
    );
    rooms.set(code, { room, ctx });
    return { room, ctx };
  }

  /** Open a socket; returns the room's end of it (messages, close code). */
  async function join(
    code: string,
    identity: Identity,
    opts: { watch?: boolean; ip?: string; device?: string } = {}
  ): Promise<FakeSocket> {
    const { room } = rooms.get(code)!;
    const res = (await room.fetch(
      roomRequest(code, identity, opts)
    )) as Response & { webSocket: FakeSocket };
    expect(res.status).toBe(101);
    return res.webSocket.peer!;
  }

  async function say(code: string, ws: FakeSocket, msg: ClientMessage) {
    await rooms
      .get(code)!
      .room.webSocketMessage(ws as unknown as WebSocket, JSON.stringify(msg));
  }

  /** The client closes its page. */
  async function close(code: string, ws: FakeSocket) {
    ws.readyState = CLOSED;
    await rooms.get(code)!.room.webSocketClose(ws as unknown as WebSocket);
  }

  async function poll(
    code: string,
    identity: Identity,
    opts: { watch?: boolean; ip?: string } = {}
  ) {
    const { room } = rooms.get(code)!;
    return room.fetch(
      roomRequest(code, identity, { ...opts, action: "state" })
    );
  }

  async function post(code: string, identity: Identity, msg: ClientMessage) {
    const { room } = rooms.get(code)!;
    return room.fetch(
      roomRequest(code, identity, { action: "send", body: msg })
    );
  }

  async function leave(code: string, identity: Identity) {
    const { room } = rooms.get(code)!;
    return room.fetch(roomRequest(code, identity, { action: "leave" }));
  }

  async function resign(code: string, identity: Identity) {
    const { room } = rooms.get(code)!;
    return room.fetch(roomRequest(code, identity, { action: "resign" }));
  }

  /** A person's PlayerRooms record now (G1). */
  async function mine(identity: Identity) {
    const entry = people.get(`p:${identity.id}`);
    if (!entry) return { playing: null, last: null };
    await entry.ctx.ready;
    return entry.obj.current(identity.id);
  }

  return {
    env,
    people,
    rooms,
    open,
    join,
    say,
    close,
    poll,
    post,
    leave,
    resign,
    mine,
  };
}

const stateOf = (ws: FakeSocket) => ws.last("state")!.state;
const deniedOf = (ws: FakeSocket) => ws.last("denied")?.denied ?? null;

const host = who("host0001");
const foe = who("foe00001");
const fans = Array.from({ length: 10 }, (_, i) => who(`fan0000${i}`));

/** A room where host and foe sit and play. */
async function playing(w: ReturnType<typeof world>, code = "ABCD") {
  await w.open(code, host);
  const h = await w.join(code, host, { ip: "10.0.0.1" });
  const f = await w.join(code, foe, { ip: "10.0.0.2" });
  expect(stateOf(f).status).toBe("playing");
  return { h, f };
}

/**
 * A game where both have moved (G1 phase 3: before that, any end is void):
 * red 炮二平五, black 马8进7.
 */
async function opened(w: ReturnType<typeof world>, code = "ABCD") {
  const { h, f } = await playing(w, code);
  const red = stateOf(h).you.side === "r" ? h : f;
  const black = red === h ? f : h;
  await w.say(code, red, { t: "move", from: [7, 2], to: [4, 2], ply: 0 });
  await w.say(code, black, { t: "move", from: [7, 9], to: [6, 7], ply: 1 });
  expect(h.messages().filter((m) => m.t === "moved")).toHaveLength(2);
  return { h, f };
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(1_000_000);
  live.writes.length = 0;
  live.removes.length = 0;
  live.fail = false;
  records.games.length = 0;
  records.facts = { pairGamesBefore: 0, sameDevice: false };
});
afterEach(() => {
  vi.useRealTimers();
});

describe("watch link", () => {
  it("never takes a seat; the old link still does", async () => {
    const w = world();
    await w.open("ABCD", host);
    const h = await w.join("ABCD", host);
    expect(stateOf(h).you.side).toBe("r");
    expect(stateOf(h).you.host).toBe(true);
    const watcher = await w.join("ABCD", fans[0]!, { watch: true });
    expect(stateOf(watcher).you.side).toBeNull();
    expect(stateOf(watcher).status).toBe("waiting");
    const f = await w.join("ABCD", foe);
    expect(stateOf(f).you.side).toBe("b");
    expect(stateOf(f).status).toBe("playing");
    expect(stateOf(f).spectators).toBe(1);
    expect(stateOf(f).audience?.map((a) => a.name)).toEqual([fans[0]!.name]);
    // No ids on the bench: a key per person and room.
    expect(JSON.stringify(stateOf(f).audience)).not.toContain(fans[0]!.id);
  });

  it("works when polling too", async () => {
    const w = world();
    await w.open("ABCD", host);
    await w.join("ABCD", host);
    const res = await w.poll("ABCD", foe, { watch: true });
    const body = (await res.json()) as RoomPollResponse;
    expect(body.state.you.side).toBeNull();
    expect(body.state.status).toBe("waiting");
  });
});

describe("spectator cap", () => {
  it(`lets ${SPECTATOR_LIMIT} in, refuses the next; more pages of one person count once`, async () => {
    const w = world();
    const { h } = await playing(w);
    const pages: FakeSocket[] = [];
    for (let i = 0; i < SPECTATOR_LIMIT; i++)
      pages.push(await w.join("ABCD", fans[i]!, { ip: `10.1.0.${i}` }));
    for (const p of pages) expect(deniedOf(p)).toBeNull();
    // a second page of a spectator: still in
    const again = await w.join("ABCD", fans[0]!, { ip: "10.1.0.0" });
    expect(deniedOf(again)).toBeNull();
    expect(stateOf(again).spectators).toBe(SPECTATOR_LIMIT);
    // the ninth person: refused, the socket closed
    const ninth = await w.join("ABCD", fans[9]!, { ip: "10.1.0.9" });
    expect(deniedOf(ninth)).toEqual({
      code: "spectators_full",
      limit: SPECTATOR_LIMIT,
    });
    expect(ninth.closeCode).toBe(ROOM_DENIED_CLOSE);
    // players keep their seats and see 8 on the bench
    expect(h.last("presence")?.spectators).toBe(SPECTATOR_LIMIT);
    expect(h.last("presence")?.audience).toHaveLength(SPECTATOR_LIMIT);
    // one leaves: the ninth gets in (no queue: they try again)
    await w.close("ABCD", pages[3]!);
    const retry = await w.join("ABCD", fans[9]!, { ip: "10.1.0.9" });
    expect(deniedOf(retry)).toBeNull();
  });

  it("refuses spectators when the host turned 允许观战 off", async () => {
    const w = world();
    await w.open("ABCD", host, { allowSpectators: false });
    await w.join("ABCD", host);
    // a seat is free: an ordinary link still sits down
    const f = await w.join("ABCD", foe);
    expect(stateOf(f).you.side).toBe("b");
    const late = await w.join("ABCD", fans[0]!);
    expect(deniedOf(late)).toEqual({ code: "no_spectators" });
  });
});

describe("presence messages", () => {
  it("someone coming / going without a seat change sends `presence`, seats send `state`", async () => {
    const w = world();
    const { h } = await playing(w);
    const before = h.messages().length;
    const s = await w.join("ABCD", fans[0]!);
    const news = h.messages().slice(before);
    expect(news.map((m) => m.t)).toEqual(["presence"]);
    await w.close("ABCD", s);
    expect(h.messages().at(-1)?.t).toBe("presence");
    expect(h.last("presence")?.spectators).toBe(0);
  });
});

describe("kicks", () => {
  it("only the host, only spectators; the kicked one is sent away until the game ends", async () => {
    const w = world();
    const { h, f } = await playing(w);
    const s = await w.join("ABCD", fans[0]!, { ip: "10.9.9.9" });
    const key = stateOf(s).you.key!;
    // the opponent can't kick
    await w.say("ABCD", f, { t: "kick", key });
    expect(f.last("error")?.code).toBe("not_allowed");
    // the host can't kick the opponent
    await w.say("ABCD", h, { t: "kick", key: stateOf(f).you.key! });
    expect(h.last("error")?.code).toBe("not_allowed");
    expect(deniedOf(f)).toBeNull();
    // the host kicks the spectator
    await w.say("ABCD", h, { t: "kick", key });
    expect(deniedOf(s)).toEqual({ code: "kicked" });
    expect(s.closeCode).toBe(ROOM_DENIED_CLOSE);
    expect(h.last("presence")?.spectators).toBe(0);
    // can't come back: same id, or a new guest id from the same IP
    expect(
      deniedOf(await w.join("ABCD", fans[0]!, { ip: "10.9.9.9" }))
    ).toEqual({ code: "kicked" });
    expect(
      deniedOf(await w.join("ABCD", fans[1]!, { ip: "10.9.9.9" }))
    ).toEqual({ code: "kicked" });
    expect((await w.poll("ABCD", fans[0]!, { ip: "10.9.9.9" })).status).toBe(
      403
    );
    // someone else from another network: fine
    expect(
      deniedOf(await w.join("ABCD", fans[2]!, { ip: "10.2.2.2" }))
    ).toBeNull();
    // the game ends: welcome back
    await w.say("ABCD", f, { t: "resign" });
    expect(stateOf(h).status).toBe("ended");
    expect(
      deniedOf(await w.join("ABCD", fans[0]!, { ip: "10.9.9.9" }))
    ).toBeNull();
  });

  it("kicked after the game: out until the next game starts", async () => {
    const w = world();
    const { h, f } = await playing(w);
    await w.say("ABCD", f, { t: "resign" });
    const s = await w.join("ABCD", fans[0]!);
    await w.say("ABCD", h, { t: "kick", key: stateOf(s).you.key! });
    expect(deniedOf(s)).toEqual({ code: "kicked" });
    expect(deniedOf(await w.join("ABCD", fans[0]!))).toEqual({
      code: "kicked",
    });
    await w.say("ABCD", h, { t: "rematch" });
    await w.say("ABCD", f, { t: "rematch" });
    expect(stateOf(h).round).toBe(2);
    expect(deniedOf(await w.join("ABCD", fans[0]!))).toBeNull();
  });

  it("an account is matched by id, not IP (the IP only keeps guests out)", async () => {
    const w = world();
    const { h } = await playing(w);
    const member = who("member01", false);
    const s = await w.join("ABCD", member, { ip: "10.5.5.5" });
    await w.say("ABCD", h, { t: "kick", key: stateOf(s).you.key! });
    expect(deniedOf(await w.join("ABCD", member, { ip: "10.6.6.6" }))).toEqual({
      code: "kicked",
    });
    // signed out on the same network: still out
    expect(
      deniedOf(await w.join("ABCD", fans[4]!, { ip: "10.5.5.5" }))
    ).toEqual({ code: "kicked" });
    // another account on that network: in
    expect(
      deniedOf(await w.join("ABCD", who("member02", false), { ip: "10.5.5.5" }))
    ).toBeNull();
  });

  it("at most 10 kicks a minute", async () => {
    const w = world();
    const { h } = await playing(w);
    for (let i = 0; i < 11; i++) {
      const s = await w.join("ABCD", who(`kick${i}abcd`), {
        ip: `10.7.0.${i}`,
      });
      await w.say("ABCD", h, { t: "kick", key: stateOf(s).you.key! });
      if (i < 10) expect(deniedOf(s)).toEqual({ code: "kicked" });
      else {
        expect(deniedOf(s)).toBeNull();
        expect(h.last("error")?.code).toBe("too_fast");
      }
    }
  });
});

describe("three rooms a person", () => {
  it("refuses a fourth room with the list; more pages count once; leaving frees a place", async () => {
    const w = world();
    const p = fans[0]!;
    for (const code of ["AAAA", "BBBB", "CCCC", "DDDD"]) {
      await w.open(code, who(`host${code}`));
      await w.join(code, who(`host${code}`));
    }
    const a = await w.join("AAAA", p);
    await w.join("AAAA", p); // a second page in the same room
    const b = await w.join("BBBB", p);
    await w.join("CCCC", p);
    const fourth = await w.join("DDDD", p);
    const denied = deniedOf(fourth);
    expect(denied?.code).toBe("too_many_rooms");
    expect(
      denied?.code === "too_many_rooms" &&
        denied.rooms.map((r) => r.code).sort()
    ).toEqual(["AAAA", "BBBB", "CCCC"]);
    // they sat down in AAAA (its seat was free)
    expect(
      denied?.code === "too_many_rooms" &&
        denied.rooms.find((r) => r.code === "AAAA")?.seated
    ).toBe(true);
    // closing one of two pages in AAAA: still three rooms
    await w.close("AAAA", a);
    expect(deniedOf(await w.join("DDDD", p))?.code).toBe("too_many_rooms");
    // 「离开」 BBBB from the list: its page is told, DDDD lets them in
    expect((await w.leave("BBBB", p)).status).toBe(204);
    expect(deniedOf(b)).toEqual({ code: "left" });
    expect(deniedOf(await w.join("DDDD", p))).toBeNull();
  });

  it("entries nobody removed expire after 6 hours", async () => {
    const w = world();
    const p = fans[0]!;
    for (const code of ["AAAA", "BBBB", "CCCC", "DDDD"]) {
      await w.open(code, who(`host${code}`));
      await w.join(code, who(`host${code}`));
    }
    for (const code of ["AAAA", "BBBB", "CCCC"]) await w.join(code, p);
    // the rooms vanish without saying goodbye (e.g. a deploy)
    expect(deniedOf(await w.join("DDDD", p))?.code).toBe("too_many_rooms");
    vi.setSystemTime(Date.now() + PRESENCE_TTL_MS + 1);
    expect(deniedOf(await w.join("DDDD", p))).toBeNull();
  });

  it("at most 12 room connections from one IP", async () => {
    const w = world();
    const codes = Array.from(
      { length: 13 },
      (_, i) =>
        `R${"ABCDEFGHJKLMN"[i]}${"ABCDEFGHJKLMN"[i]}${"ABCDEFGHJKLMN"[i]}`
    );
    for (const code of codes) {
      await w.open(code, who(`h${code}abcd`));
      await w.join(code, who(`h${code}abcd`), {
        ip: `10.8.${code.charCodeAt(1)}.1`,
      });
    }
    let refused = 0;
    for (const [i, code] of codes.entries()) {
      const ws = await w.join(code, who(`school${i}ab`), { ip: "10.10.10.10" });
      if (deniedOf(ws)?.code === "too_many_rooms_ip") refused++;
    }
    expect(refused).toBe(1);
  });

  it("a game starting takes the room off the host's waiting list", async () => {
    const w = world();
    await w.open("ABCD", host);
    const ns = (
      w.env as unknown as { PLAYER_ROOMS: { get(n: string): PlayerRooms } }
    ).PLAYER_ROOMS;
    await ns.get(`p:${host.id}`).host("ABCD");
    expect(await ns.get(`p:${host.id}`).hosting()).toEqual(["ABCD"]);
    await w.join("ABCD", host);
    await w.join("ABCD", foe);
    expect(await ns.get(`p:${host.id}`).hosting()).toEqual([]);
  });
});

describe("message limits", () => {
  it("chat: bursts of 5, then refused; 20 refusals cut the connection for 5 minutes", async () => {
    const w = world();
    await playing(w);
    const s = await w.join("ABCD", fans[0]!);
    for (let i = 0; i < 5; i++)
      await w.say("ABCD", s, { t: "chat", text: `hi ${i}` });
    expect(s.last("error")).toBeUndefined();
    await w.say("ABCD", s, { t: "chat", text: "one more" });
    expect(s.last("error")?.code).toBe("rate_limited");
    // a second later one more is fine
    vi.setSystemTime(Date.now() + 1000);
    const errors = () => s.messages().filter((m) => m.t === "error").length;
    const before = errors();
    await w.say("ABCD", s, { t: "chat", text: "later" });
    expect(errors()).toBe(before);
    // flooding: cut off after 20 refusals within a minute
    for (let i = 0; i < 30 && !deniedOf(s); i++)
      await w.say("ABCD", s, { t: "quick", id: "haha" });
    expect(deniedOf(s)?.code).toBe("cooldown");
    expect(s.closeCode).toBe(ROOM_DENIED_CLOSE);
    expect(deniedOf(await w.join("ABCD", fans[0]!))?.code).toBe("cooldown");
    vi.setSystemTime(Date.now() + COOLDOWN_MS + 1);
    expect(deniedOf(await w.join("ABCD", fans[0]!))).toBeNull();
  });

  it("other actions: 10 a second", async () => {
    const w = world();
    const { h } = await playing(w);
    for (let i = 0; i < 10; i++) await w.say("ABCD", h, { t: "ping", at: i });
    expect(h.last("error")).toBeUndefined();
    await w.say("ABCD", h, { t: "ping", at: 99 });
    expect(h.last("error")?.code).toBe("too_fast");
  });

  it("unreadable / oversized messages count as refusals", async () => {
    const w = world();
    await playing(w);
    const s = await w.join("ABCD", fans[0]!);
    const { room } = w.rooms.get("ABCD")!;
    await room.webSocketMessage(s as unknown as WebSocket, "x".repeat(600_000));
    expect(s.last("error")?.code).toBe("bad_message");
  });
});

describe("polling", () => {
  it("a poll sooner than 1.5 s (players) / 3 s (spectators) is refused with 429", async () => {
    const w = world();
    await w.open("ABCD", host);
    expect((await w.poll("ABCD", host)).status).toBe(200);
    expect((await w.poll("ABCD", host)).status).toBe(429);
    vi.setSystemTime(Date.now() + 1600);
    expect((await w.poll("ABCD", host)).status).toBe(200);
    await w.join("ABCD", foe);
    expect((await w.poll("ABCD", fans[0]!)).status).toBe(200);
    vi.setSystemTime(Date.now() + 2000);
    expect((await w.poll("ABCD", fans[0]!)).status).toBe(429);
    vi.setSystemTime(Date.now() + 1100);
    expect((await w.poll("ABCD", fans[0]!)).status).toBe(200);
  });

  it("polling sends share the limits: too fast is 429, flooding cuts off (403)", async () => {
    const w = world();
    await playing(w);
    expect((await w.poll("ABCD", fans[0]!)).status).toBe(200);
    const statuses: number[] = [];
    for (let i = 0; i < 30; i++) {
      const res = await w.post("ABCD", fans[0]!, { t: "quick", id: "haha" });
      statuses.push(res.status);
      if (res.status === 403) {
        expect(
          ((await res.json()) as { denied: { code: string } }).denied.code
        ).toBe("cooldown");
        break;
      }
    }
    expect(statuses.slice(0, 5)).toEqual([200, 200, 200, 200, 200]);
    expect(statuses[5]).toBe(429);
    expect(statuses.at(-1)).toBe(403);
    vi.setSystemTime(Date.now() + 4000);
    expect((await w.poll("ABCD", fans[0]!)).status).toBe(403);
  });

  it("polling spectators count against the cap like sockets", async () => {
    const w = world();
    await playing(w);
    for (let i = 0; i < SPECTATOR_LIMIT; i++)
      expect(
        (await w.poll("ABCD", fans[i]!, { ip: `10.3.0.${i}` })).status
      ).toBe(200);
    const res = await w.poll("ABCD", fans[9]!);
    expect(res.status).toBe(403);
    const body = (await res.json()) as { code: string; denied: unknown };
    expect(body.code).toBe("denied");
    expect(body.denied).toEqual({
      code: "spectators_full",
      limit: SPECTATOR_LIMIT,
    });
  });
});

describe("no ids leave the room", () => {
  it("guest ids (credentials) and account ids appear in nothing a client gets", async () => {
    const w = world();
    const member = who("member77", false);
    const memberFan = who("member88", false);
    const sockets: FakeSocket[] = [];
    const bodies: string[] = [];
    const keep = async (res: Response) => {
      bodies.push(await res.clone().text());
      return res;
    };
    await w.open("ABCD", host);
    sockets.push(await w.join("ABCD", host, { ip: "10.0.0.1" }));
    sockets.push(await w.join("ABCD", fans[0]!, { watch: true }));
    sockets.push(await w.join("ABCD", member, { ip: "10.0.0.2" }));
    sockets.push(await w.join("ABCD", memberFan, { ip: "10.0.0.3" }));
    await keep(await w.poll("ABCD", fans[1]!, { ip: "10.0.0.4" }));
    const [h, s0, m] = sockets as [FakeSocket, FakeSocket, FakeSocket];
    await w.say("ABCD", h, { t: "chat", text: "hello" });
    await w.say("ABCD", s0, { t: "quick", id: "haha" });
    await keep(
      await w.post("ABCD", fans[1]!, { t: "chat", text: "from a poller" })
    );
    await w.say("ABCD", m, { t: "resign" });
    await w.say("ABCD", h, { t: "rematch" });
    await w.say("ABCD", m, { t: "rematch" });
    await w.say("ABCD", h, { t: "kick", key: stateOf(s0).you.key! });
    sockets.push(await w.join("ABCD", fans[0]!)); // kicked: denied
    for (let i = 2; i < 10; i++)
      sockets.push(await w.join("ABCD", fans[i]!, { ip: `10.4.0.${i}` }));
    vi.setSystemTime(Date.now() + 5000);
    await keep(await w.poll("ABCD", fans[1]!, { ip: "10.0.0.4" }));
    const summary = JSON.stringify(await w.rooms.get("ABCD")!.room.summary());
    const out = [...sockets.flatMap((s) => s.sent), ...bodies, summary].join(
      "\n"
    );
    expect(out).toContain('"t":"presence"');
    expect(out).toContain('"t":"denied"');
    expect(out).toContain("hello");
    for (const person of [host, foe, member, memberFan, ...fans]) {
      const raw = person.id.replace(/^guest:/, "");
      expect(out).not.toContain(raw);
    }
    // keys still tell people apart, and you see your own
    const st = stateOf(h);
    const mine = st.you.side!;
    expect(st.players[mine]?.id).toBe(st.you.id);
    expect(st.players[mine === "r" ? "b" : "r"]?.id).not.toBe(st.you.id);
    expect(st.you.key).toBe(st.you.id);
  });

  it("older rooms get a key salt when they wake up", async () => {
    const w = world();
    const { ctx } = await w.open("ABCD", host);
    const stored = (await ctx.storage.get<{ keySalt?: string }>("room"))!;
    expect(stored.keySalt).toMatch(/^[0-9a-f]{24}$/);
    delete stored.keySalt;
    const ctx2 = new FakeCtx();
    await ctx2.storage.put("room", stored);
    const room = new GameRoom(ctx2 as unknown as DurableObjectState, w.env);
    await ctx2.ready;
    expect(
      (await ctx2.storage.get<{ keySalt?: string }>("room"))!.keySalt
    ).toMatch(/^[0-9a-f]{24}$/);
    w.rooms.set("ABCD", { room, ctx: ctx2 });
    const h = await w.join("ABCD", host);
    expect(stateOf(h).you.id).not.toContain("host0001");
  });
});

describe("older rooms", () => {
  it("a room stored before 观战 (no allowSpectators / bans / present, old pollers) still works", async () => {
    const w = world();
    const ctx = new FakeCtx();
    const settings = roomSettingsSchema.parse({
      timeControl: null,
    }) as Partial<RoomSettings>;
    delete settings.allowSpectators;
    delete (settings as { variant?: string }).variant;
    await ctx.storage.put("room", {
      code: "OLDR",
      hostId: host.id,
      settings,
      status: "waiting",
      seats: { r: null, b: null },
      moves: [],
      clocks: null,
      result: null,
      reason: null,
      designs: { r: null, b: null },
      drawOffer: null,
      rematch: { r: false, b: false },
      round: 1,
      startedAt: null,
      chat: [],
      awayDeadline: { r: null, b: null },
      createdAt: 1,
    });
    await ctx.storage.put("pollers", [
      { identity: fans[5], lastSeen: Date.now() - 1000 },
    ]);
    const room = new GameRoom(ctx as unknown as DurableObjectState, w.env);
    await ctx.ready;
    w.rooms.set("OLDR", { room, ctx });
    const h = await w.join("OLDR", host);
    const f = await w.join("OLDR", foe);
    const s = await w.join("OLDR", fans[0]!);
    expect(stateOf(h).settings.allowSpectators).toBe(true);
    expect(stateOf(h).settings.variant).toBe("xiangqi");
    expect(stateOf(f).status).toBe("playing");
    expect(deniedOf(s)).toBeNull();
    // the old poller (no lastPoll / ip) counts as a spectator
    expect(stateOf(s).spectators).toBe(2);
  });
});

/** A D1 with only the moderators' words table (drizzle reads it with raw()). */
function wordsDb(rows: { word: string; kind: string; category: string }[]) {
  const db = {
    reads: 0,
    prepare: () => {
      const stmt = {
        bind: () => stmt,
        raw: async () => {
          db.reads++;
          return rows.map((r) => [r.word, r.kind, r.category]);
        },
        all: async () => {
          db.reads++;
          return { results: rows };
        },
      };
      return stmt;
    },
  };
  return db;
}

describe("word filter in rooms (内容安全 M1)", () => {
  const lines = (ws: FakeSocket) =>
    ws
      .messages()
      .filter((m) => m.t === "chat")
      .map((m) => (m.t === "chat" ? m.line : null)!);

  beforeEach(() => forgetServerTextFilter());

  it("listed words are masked in both channels; quick phrases and stickers untouched", async () => {
    const w = world();
    const { h, f } = await playing(w);
    const s = await w.join("ABCD", fans[0]!, { ip: "10.1.0.1" });
    await w.say("ABCD", h, { t: "chat", text: "you f.u.c.k.i.n.g noob" });
    await w.say("ABCD", f, { t: "chat", text: "傻 逼" });
    await w.say("ABCD", s, { t: "chat", text: "nice shiitake class" });
    await w.say("ABCD", s, { t: "chat", text: "他媽的" });
    await w.say("ABCD", h, { t: "quick", id: "nice_move" });
    expect(lines(s).map((l) => [l.text, l.masked ?? false])).toEqual([
      ["you *** noob", true],
      ["***", true], // nothing but swearing: still sent, masked
      ["nice shiitake class", false],
      ["***", true],
      ["好棋！", false],
    ]);
    // the 观众席 line is masked too, and still hidden from the players
    expect(lines(h).map((l) => l.text)).toEqual([
      "you *** noob",
      "***",
      "好棋！",
    ]);
    // the stored log (reload, polling) has the masked text only
    const s2 = await w.join("ABCD", fans[1]!, { ip: "10.1.0.2" });
    const log = JSON.stringify(s2.last("chat_log"));
    expect(log).not.toMatch(/fuck|f\.u\.c\.k|傻 逼|他媽/);
  });

  it("web addresses, contact details and spam are refused, only the sender is told", async () => {
    const w = world();
    const { h, f } = await playing(w);
    for (const text of [
      "visit evil.com",
      "加我微信 abc123",
      "qq 12345678",
      "代练上分",
    ])
      await w.say("ABCD", h, { t: "chat", text });
    expect(lines(f)).toEqual([]);
    expect(lines(h)).toEqual([]);
    const errors = h.messages().filter((m) => m.t === "error");
    expect(errors.map((e) => e.t === "error" && e.code)).toEqual([
      "chat_refused",
      "chat_refused",
      "chat_refused",
      "chat_refused",
    ]);
    // not counted as refused-too-fast (no cool-down for this)
    expect(h.closeCode).toBeNull();
    // our own links are fine
    await w.say("ABCD", h, {
      t: "chat",
      text: "papergenerals.com/r/ABCD",
    });
    expect(lines(f).map((l) => l.text)).toEqual(["papergenerals.com/r/ABCD"]);
    // polling: same answer
    await w.poll("ABCD", fans[2]!, { ip: "10.1.0.3" });
    const res = await w.post("ABCD", fans[2]!, {
      t: "chat",
      text: "www.spam.cn",
    });
    const body = (await res.json()) as RoomPollResponse;
    expect(body.messages.map((m) => m.t === "error" && m.code)).toContain(
      "chat_refused"
    );
  });

  it("the moderators' words (D1) are read once a minute, not per line", async () => {
    const w = world();
    const db = wordsDb([
      { word: "noob", kind: "block", category: "custom" },
      { word: "牛逼", kind: "allow", category: "custom" },
    ]);
    (w.env as unknown as Record<string, unknown>).DB = db;
    const { h, f } = await playing(w);
    await w.say("ABCD", h, { t: "chat", text: "noob" });
    await w.say("ABCD", h, { t: "chat", text: "牛逼" });
    for (let i = 0; i < 3; i++)
      await w.say("ABCD", f, { t: "chat", text: `hi noob ${i}` });
    expect(lines(f).map((l) => l.text)).toEqual([
      "***",
      "牛逼",
      "hi *** 0",
      "hi *** 1",
      "hi *** 2",
    ]);
    expect(db.reads).toBe(1);
    // a minute later: read again (a new word shows up within 60 s)
    vi.setSystemTime(1_000_000 + 60_000);
    await w.say("ABCD", h, { t: "chat", text: "ok" });
    expect(db.reads).toBe(2);
  });

  it("names: masked when shown, contact details replaced (identity.ts)", async () => {
    const id = (name: string) =>
      resolveIdentity(
        new Request("https://x/api/rooms/ABCD/ws"),
        new URL(
          `https://x/api/rooms/ABCD/ws?guest=abcdefgh12&name=${encodeURIComponent(name)}`
        )
      );
    expect((await id("小明"))?.name).toBe("小明");
    expect((await id("fuck you"))?.name).toBe("*** you");
    expect((await id("傻逼123"))?.name).toBe("***123");
    expect((await id("加我vx abc123"))?.name).toBe("游客abcd");
    expect((await id("Scunthorpe"))?.name).toBe("Scunthorpe");
  });
});

describe("chat channels (观战 W2)", () => {
  const lines = (ws: FakeSocket) =>
    ws
      .messages()
      .filter((m) => m.t === "chat")
      .map((m) => (m.t === "chat" ? m.line : null)!);

  it("spectators talk in 观众席: hidden from the players during the game, shown after", async () => {
    const w = world();
    const { h, f } = await playing(w);
    const s1 = await w.join("ABCD", fans[0]!, { ip: "10.1.0.1" });
    const s2 = await w.join("ABCD", fans[1]!, { ip: "10.1.0.2" });
    await w.say("ABCD", s1, { t: "chat", text: "he will lose" });
    await w.say("ABCD", h, { t: "quick", id: "hello" });
    // spectators get both channels, players only 对局
    expect(lines(s2).map((l) => [l.text, l.channel])).toEqual([
      ["he will lose", "audience"],
      ["你好！", undefined],
    ]);
    expect(lines(f).map((l) => l.text)).toEqual(["你好！"]);
    expect(lines(h).map((l) => l.text)).toEqual(["你好！"]);
    // lines carry the speaker's room key (avatar), never the id
    expect(lines(s2)[0]!.key).toBe(stateOf(s1).you.key);
    expect(JSON.stringify(s2.messages())).not.toContain(fans[0]!.id);
    // a player reloading mid-game: the log has no 观众席 either
    const h2 = await w.join("ABCD", host, { ip: "10.0.0.1" });
    expect(h2.last("chat_log")?.lines.map((l) => l.text)).toEqual(["你好！"]);
    // polling players: same
    const polled = (await (
      await w.poll("ABCD", foe, { ip: "10.0.0.2" })
    ).json()) as RoomPollResponse;
    expect(polled.chat.map((l) => l.text)).toEqual(["你好！"]);
    // the game ends: players get the whole log
    await w.say("ABCD", f, { t: "resign" });
    expect(f.last("chat_log")?.lines.map((l) => l.text)).toEqual([
      "he will lose",
      "你好！",
    ]);
    await w.say("ABCD", s2, { t: "chat", text: "gg" });
    expect(lines(h).at(-1)?.text).toBe("gg");
  });

  it("keeps 30 lines per channel", async () => {
    const { appendChat } = await import("../room-data");
    let chat: import("@papergenerals/game").ChatLine[] = [];
    for (let i = 0; i < 40; i++)
      chat = appendChat(chat, { from: "r", name: "A", text: `g${i}`, at: i });
    chat = appendChat(chat, {
      from: null,
      name: "S",
      channel: "audience",
      text: "a",
      at: 99,
    });
    expect(chat).toHaveLength(31);
    expect(chat[0]!.text).toBe("g10");
    expect(chat.at(-1)!.channel).toBe("audience");
  });
});

describe("坐下来下一盘 / 继续看下一局 (观战 W2)", () => {
  it("a player gone after the game leaves the seat to a spectator; the next game keeps sides", async () => {
    const w = world();
    const { h, f } = await playing(w);
    const s = await w.join("ABCD", fans[0]!, { ip: "10.1.0.1" });
    const other = await w.join("ABCD", fans[1]!, { ip: "10.1.0.2" });
    // no sitting during a game
    await w.say("ABCD", s, { t: "sit" });
    expect(s.last("error")?.code).toBe("not_allowed");
    await w.say("ABCD", h, { t: "resign" });
    expect(stateOf(s).vacant).toBeUndefined();
    // the foe leaves; a reload (back within 15 s) keeps the seat
    await w.close("ABCD", f);
    vi.setSystemTime(1_000_000 + 5_000);
    const back = await w.join("ABCD", foe, { ip: "10.0.0.2" });
    expect(stateOf(back).you.side).toBe("b");
    await w.close("ABCD", back);
    const left = Date.now();
    // 15 s later the room tells everyone (alarm)
    const { room, ctx } = w.rooms.get("ABCD")!;
    expect(ctx.storage.alarm).toBeLessThanOrEqual(left + 15_050);
    vi.setSystemTime(left + 10_000);
    await room.alarm(); // the first leave's alarm: nothing due yet
    expect(stateOf(s).vacant).toBeUndefined();
    expect(ctx.storage.alarm).toBe(left + 15_050);
    vi.setSystemTime(left + 15_100);
    await room.alarm();
    expect(stateOf(s).vacant).toEqual(["b"]);
    // a spectator sits down: they want to play, the host is asked
    await w.say("ABCD", s, { t: "sit" });
    let st = stateOf(h);
    expect(st.players.b?.name).toBe(fans[0]!.name);
    expect(st.rematch).toEqual({ r: false, b: true });
    expect(st.status).toBe("ended");
    expect(stateOf(s).you.side).toBe("b");
    // nobody else can sit now
    await w.say("ABCD", other, { t: "sit" });
    expect(other.last("error")?.code).toBe("not_allowed");
    // the host agrees: next game, same sides (a new pair)
    await w.say("ABCD", h, { t: "rematch" });
    st = stateOf(h);
    expect(st.status).toBe("playing");
    expect(st.round).toBe(2);
    expect(st.you.side).toBe("r");
    // 继续看下一局: the other spectator is still here and watching
    expect(stateOf(other).status).toBe("playing");
    expect(stateOf(other).you.side).toBeNull();
    // the old foe comes back: a spectator now
    const old = await w.join("ABCD", foe, { ip: "10.0.0.2" });
    expect(stateOf(old).you.side).toBeNull();
  });

  it("the same two players swap sides on a rematch", async () => {
    const w = world();
    const { h, f } = await playing(w);
    await w.say("ABCD", h, { t: "resign" });
    await w.say("ABCD", h, { t: "rematch" });
    await w.say("ABCD", f, { t: "rematch" });
    expect(stateOf(h).you.side).toBe("b");
  });

  it("an empty seat while waiting can be taken from a watch link", async () => {
    const w = world();
    await w.open("ABCD", host);
    const h = await w.join("ABCD", host);
    const s = await w.join("ABCD", fans[0]!, { watch: true });
    expect(stateOf(s).vacant).toEqual(["b"]);
    await w.say("ABCD", s, { t: "sit" });
    expect(stateOf(h).status).toBe("playing");
    expect(stateOf(s).you.side).toBe("b");
  });

  it("vacantSeats: never mid-game, after 15 s away after a game", async () => {
    const { freshRoom, vacantSeats, SEAT_FREE_AFTER_MS } =
      await import("../room-data");
    const d = freshRoom("ABCD", roomSettingsSchema.parse({}), host.id, 0);
    d.seats = {
      r: { ...host, avatar: host.avatar },
      b: { ...foe, avatar: foe.avatar },
    };
    const gone = () => false;
    d.status = "playing";
    expect(vacantSeats(d, gone, 0)).toEqual([]);
    d.status = "ended";
    expect(vacantSeats(d, gone, 0)).toEqual([]);
    d.leftAt = { r: 0 };
    expect(vacantSeats(d, gone, SEAT_FREE_AFTER_MS - 1)).toEqual([]);
    expect(vacantSeats(d, gone, SEAT_FREE_AFTER_MS)).toEqual(["r"]);
    expect(vacantSeats(d, () => true, SEAT_FREE_AFTER_MS)).toEqual([]);
  });
});

describe("贴图表情 (观战 W2)", () => {
  it("bench reactions: the first at once, then merged a second, to everyone; only ids", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
    vi.setSystemTime(1_000_000);
    const w = world();
    const { h } = await playing(w);
    const s1 = await w.join("ABCD", fans[0]!, { ip: "10.1.0.1" });
    const s2 = await w.join("ABCD", fans[1]!, { ip: "10.1.0.2" });
    const s3 = await w.join("ABCD", fans[2]!, { ip: "10.1.0.3" });
    const emotes = () => h.messages().filter((m) => m.t === "emotes");
    // a reaction after a quiet second: out at once (no timer keeps the room awake)
    await w.say("ABCD", s1, { t: "emote", id: "clap" });
    expect(emotes()).toHaveLength(1);
    expect(h.last("emotes")!.items).toEqual([
      { key: stateOf(s1).you.key, id: "clap", n: 1 },
    ]);
    // more within that second: merged into one broadcast at its end
    await vi.advanceTimersByTimeAsync(300);
    await w.say("ABCD", s2, { t: "emote", id: "wow" });
    await w.say("ABCD", s3, { t: "emote", id: "clap" });
    expect(emotes()).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(699);
    expect(emotes()).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(emotes()).toHaveLength(2);
    const items = h.last("emotes")!.items;
    expect(items).toEqual([
      { key: stateOf(s2).you.key, id: "wow", n: 1 },
      { key: stateOf(s3).you.key, id: "clap", n: 1 },
    ]);
    expect(s2.last("emotes")?.items).toEqual(items);
    // later: quiet again, so the next one is out at once; the same person
    // on two pages within that second: one item, n = 2
    await vi.advanceTimersByTimeAsync(3000);
    const s1b = await w.join("ABCD", fans[0]!, { ip: "10.1.0.1" });
    await w.say("ABCD", s2, { t: "emote", id: "wow" });
    expect(emotes()).toHaveLength(3);
    await w.say("ABCD", s1, { t: "emote", id: "boom" });
    await w.say("ABCD", s1b, { t: "emote", id: "boom" });
    await vi.advanceTimersByTimeAsync(1000);
    expect(emotes()).toHaveLength(4);
    expect(h.last("emotes")!.items).toEqual([
      { key: stateOf(s1).you.key, id: "boom", n: 2 },
    ]);
    // a polling client gets the recent ones with its state
    const polled = (await (
      await w.poll("ABCD", fans[3]!, { watch: true, ip: "10.1.0.4" })
    ).json()) as RoomPollResponse;
    expect(polled.emotes?.map((r) => r.id)).toEqual([
      "clap",
      "wow",
      "clap",
      "wow",
      "boom",
    ]);
  });

  it("one emote every 3 seconds; players don't react on the bench", async () => {
    const w = world();
    const { h } = await playing(w);
    const s = await w.join("ABCD", fans[0]!, { ip: "10.1.0.1" });
    await w.say("ABCD", s, { t: "emote", id: "clap" });
    await w.say("ABCD", s, { t: "emote", id: "clap", chat: true });
    expect(s.last("error")?.code).toBe("emote_too_fast");
    vi.setSystemTime(1_000_000 + 3_100);
    await w.say("ABCD", s, { t: "emote", id: "nice", chat: true });
    expect(s.last("chat")?.line).toMatchObject({
      emote: "nice",
      text: "[好棋]",
      channel: "audience",
    });
    await w.say("ABCD", h, { t: "emote", id: "clap" });
    expect(h.last("error")?.code).toBe("not_allowed");
    vi.setSystemTime(1_000_000 + 6_200);
    await w.say("ABCD", h, { t: "emote", id: "again", chat: true });
    expect(h.last("chat")?.line).toMatchObject({ emote: "again", from: "r" });
  });

  it("「观众可以发贴图」 off: spectators can't, players still can", async () => {
    const w = world();
    await w.open("ABCD", host, { allowEmotes: false });
    const h = await w.join("ABCD", host);
    await w.join("ABCD", foe);
    const s = await w.join("ABCD", fans[0]!, { ip: "10.1.0.1" });
    await w.say("ABCD", s, { t: "emote", id: "clap", chat: true });
    expect(s.last("error")?.code).toBe("not_allowed");
    await w.say("ABCD", h, { t: "emote", id: "clap", chat: true });
    expect(h.last("chat")?.line.emote).toBe("clap");
  });

  it("only known ids get through", () => {
    const schema = clientMessageSchemaFor("chess");
    expect(schema.safeParse({ t: "emote", id: "clap" }).success).toBe(true);
    for (const id of ["Clap", "<img>", "", 3, "toString"])
      expect(schema.safeParse({ t: "emote", id }).success).toBe(false);
    expect(
      normalizeRoomSettings(
        roomSettingsSchema.parse({}) as unknown as Parameters<
          typeof normalizeRoomSettings
        >[0]
      ).allowEmotes
    ).toBe(true);
    const old = { ...roomSettingsSchema.parse({}) } as Record<string, unknown>;
    delete old.allowEmotes;
    expect(
      normalizeRoomSettings(old as Parameters<typeof normalizeRoomSettings>[0])
        .allowEmotes
    ).toBe(true);
  });
});

describe("「正在对局」 writes (观战 W3)", () => {
  type Row = import("../live-games").LiveRow;
  const rows = () => live.writes.map((x) => x.row as Row);
  const chessMoves = [
    { from: [4, 1], to: [4, 3] },
    { from: [4, 6], to: [4, 4] },
    { from: [6, 0], to: [5, 2] },
    { from: [1, 7], to: [2, 5] },
    { from: [5, 0], to: [2, 3] },
    { from: [6, 7], to: [5, 5] },
  ] as const;

  it("listed when the game starts; moves are written at most every 30 s (by the alarm), never per move", async () => {
    const w = world();
    await w.open("ABCD", host, { variant: "chess" });
    const h = await w.join("ABCD", host, { ip: "10.0.0.1" });
    const f = await w.join("ABCD", foe, { ip: "10.0.0.2" });
    expect(rows()).toHaveLength(1);
    expect(rows()[0]!.status).toBe("playing");
    expect(rows()[0]!.ply).toBe(0);
    const { room, ctx } = w.rooms.get("ABCD")!;
    const [red, black] = stateOf(h).you.side === "r" ? [h, f] : [f, h];
    // six moves in 12 s: no write
    for (const [i, m] of chessMoves.entries()) {
      vi.setSystemTime(1_000_000 + (i + 1) * 2000);
      await w.say("ABCD", i % 2 ? black : red, {
        t: "move",
        from: [...m.from],
        to: [...m.to],
        ply: i,
      });
    }
    expect(h.messages().filter((m) => m.t === "moved")).toHaveLength(6);
    expect(live.writes).toHaveLength(1);
    // the alarm is set for the position write: 30 s + 30 s grace (C1 3A)
    expect(ctx.storage.alarm).toBe(1_000_000 + 60_000);
    vi.setSystemTime(1_000_000 + 60_000);
    await room.alarm();
    expect(live.writes).toHaveLength(2);
    const last = rows()[1]!;
    expect(last.ply).toBe(6);
    expect(last.lastMove).toBe("6755");
    expect(last.turn).toBe("r");
    expect(last.board).toBe(
      "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R"
    );
  });

  it("spectators: a key moment, at most every 5 s; the game ending removes the row at once", async () => {
    const w = world();
    const { h } = await playing(w);
    const fanSockets: FakeSocket[] = [];
    for (let i = 0; i < 3; i++)
      fanSockets.push(await w.join("ABCD", fans[i]!, { ip: `10.1.0.${i}` }));
    expect(live.writes).toHaveLength(1); // within 5 s of the start
    const { room, ctx } = w.rooms.get("ABCD")!;
    expect(ctx.storage.alarm).toBe(1_000_000 + 5000);
    vi.setSystemTime(1_000_000 + 5000);
    await room.alarm();
    expect(live.writes).toHaveLength(2);
    expect(rows()[1]!.spectators).toBe(3);
    // one leaves 10 s later: written right away (5 s passed)
    vi.setSystemTime(1_000_000 + 15_000);
    await w.close("ABCD", fanSockets[0]!);
    expect(rows().at(-1)!.spectators).toBe(2);
    // resign: removed now
    await w.say("ABCD", h, { t: "resign" });
    expect(live.removes).toHaveLength(1);
  });

  it("after the game: listed again when a seat is free (somebody still here), removed when everyone left", async () => {
    const w = world();
    const { h, f } = await playing(w);
    const s = await w.join("ABCD", fans[0]!, { ip: "10.1.0.1" });
    await w.say("ABCD", h, { t: "resign" });
    expect(live.removes).toHaveLength(1);
    const writesBefore = live.writes.length;
    await w.close("ABCD", f);
    const left = Date.now();
    vi.setSystemTime(left + 15_100);
    await w.rooms.get("ABCD")!.room.alarm();
    expect(stateOf(s).vacant).toEqual(["b"]);
    expect(live.writes).toHaveLength(writesBefore + 1);
    const row = rows().at(-1)!;
    expect(row.status).toBe("ended");
    expect(row.vacant).toBe(true);
    // everyone goes: removed
    await w.close("ABCD", s);
    await w.close("ABCD", h);
    expect(live.removes).toHaveLength(2);
  });

  it("private rooms and rooms without spectators never write", async () => {
    for (const settings of [{ listed: false }, { allowSpectators: false }]) {
      const w = world();
      await w.open("ABCD", host, settings);
      await w.join("ABCD", host);
      await w.join("ABCD", foe);
      expect(live.writes).toHaveLength(0);
    }
  });

  it("costs: a move every 10 s for 200 s → a D1 write per 30 s, ≤ 2 extra room storage writes each", async () => {
    const sq = (a: number, b: number, c: number, d: number) => ({
      from: [a, b] as [number, number],
      to: [c, d] as [number, number],
    });
    const moves = [
      sq(4, 1, 4, 3),
      sq(4, 6, 4, 4),
      sq(6, 0, 5, 2),
      sq(1, 7, 2, 5),
      sq(5, 0, 2, 3),
      sq(6, 7, 5, 5),
      sq(3, 1, 3, 2),
      sq(3, 6, 3, 5),
      sq(1, 0, 2, 2),
      sq(5, 7, 4, 6),
      sq(7, 1, 7, 2),
      sq(7, 6, 7, 5),
      sq(0, 1, 0, 2),
      sq(0, 6, 0, 5),
      sq(1, 1, 1, 2),
      sq(1, 6, 1, 5),
      sq(6, 1, 6, 2),
      sq(6, 6, 6, 5),
      sq(0, 2, 0, 3),
      sq(0, 5, 0, 4),
    ];
    const run = async (listed: boolean) => {
      vi.setSystemTime(1_000_000);
      live.writes.length = 0;
      const w = world();
      await w.open("ABCD", host, {
        variant: "chess",
        listed,
        timeControl: { initialMs: 600_000, incrementMs: 5000 },
      });
      const h = await w.join("ABCD", host, { ip: "10.0.0.1" });
      const f = await w.join("ABCD", foe, { ip: "10.0.0.2" });
      const { room, ctx } = w.rooms.get("ABCD")!;
      let writes = 0;
      const put = ctx.storage.put.bind(ctx.storage);
      const setAlarm = ctx.storage.setAlarm.bind(ctx.storage);
      ctx.storage.put = async (k: string, v: unknown) => (writes++, put(k, v));
      ctx.storage.setAlarm = async (at: number) => (writes++, setAlarm(at));
      const [red, black] = stateOf(h).you.side === "r" ? [h, f] : [f, h];
      for (const [i, m] of moves.entries()) {
        const now = 1_000_000 + (i + 1) * 10_000;
        // the runtime: an alarm due before this move fires first
        while (ctx.storage.alarm !== null && ctx.storage.alarm <= now) {
          vi.setSystemTime(ctx.storage.alarm);
          ctx.storage.alarm = null;
          await room.alarm();
        }
        vi.setSystemTime(now);
        await w.say("ABCD", i % 2 ? black : red, { t: "move", ...m, ply: i });
      }
      expect(red.messages().filter((x) => x.t === "moved")).toHaveLength(20);
      return { writes, d1: live.writes.length };
    };
    const quiet = await run(false);
    const listed = await run(true);
    // 200 s: the start + one every 30 s
    expect(quiet.d1).toBe(0);
    expect(listed.d1).toBeGreaterThanOrEqual(6);
    expect(listed.d1).toBeLessThanOrEqual(8);
    expect(listed.writes - quiet.writes).toBeLessThanOrEqual(2 * listed.d1);
  });

  it("a failed write is tried again (alarm), and carries no ids", async () => {
    live.fail = true;
    const w = world();
    const member = who("member77", false);
    await w.open("ABCD", member);
    await w.join("ABCD", member);
    await w.join("ABCD", foe);
    expect(live.writes).toHaveLength(0);
    const { room, ctx } = w.rooms.get("ABCD")!;
    expect(ctx.storage.alarm).toBe(1_000_000 + 30_000);
    live.fail = false;
    vi.setSystemTime(1_000_000 + 30_000);
    await room.alarm();
    expect(live.writes).toHaveLength(1);
    const text = JSON.stringify(live.writes);
    for (const id of [member.id, foe.id]) expect(text).not.toContain(id);
  });
});

describe("离开与结束对局 (G1)", () => {
  it("leaving starts a 3-minute countdown both players (and spectators) see; coming back says welcome", async () => {
    expect(RECONNECT_GRACE_MS).toBe(180_000);
    expect(AWAY_END_AFTER_MS).toBe(90_000);
    const w = world();
    const { h, f } = await playing(w);
    const fan = await w.join("ABCD", fans[0]!, { watch: true });
    const left = Date.now();
    await w.close("ABCD", f);
    const away = {
      since: left,
      until: left + RECONNECT_GRACE_MS,
      endFrom: left + AWAY_END_AFTER_MS,
    };
    expect(h.last("presence")?.away).toEqual({ b: away });
    expect(fan.last("presence")?.away).toEqual({ b: away });
    // a page opened now gets it in the state
    const late = await w.join("ABCD", fans[1]!, { watch: true });
    expect(stateOf(late).away).toEqual({ b: away });
    // still on at 2:59; back: the countdown is gone, and they are welcomed
    vi.setSystemTime(left + RECONNECT_GRACE_MS - 1000);
    await w.rooms.get("ABCD")!.room.alarm();
    expect(stateOf(h).status).toBe("playing");
    const back = await w.join("ABCD", foe, { ip: "10.0.0.2" });
    expect(back.last("welcome_back")).toBeTruthy();
    expect(stateOf(back).away).toBeUndefined();
    expect(h.last("presence")?.away).toEqual({});
    // the host never got a welcome (never left), nor do spectators
    expect(h.last("welcome_back")).toBeUndefined();
    expect(fan.last("welcome_back")).toBeUndefined();
  });

  it("a second page / a reload before the old socket closes is not 「away」", async () => {
    const w = world();
    const { h, f } = await playing(w);
    const again = await w.join("ABCD", foe, { ip: "10.0.0.2" });
    expect(again.last("welcome_back")).toBeUndefined();
    await w.close("ABCD", f);
    expect(h.last("presence")?.away ?? {}).toEqual({});
  });

  it("after 3 minutes away the game ends (abandon)", async () => {
    const w = world();
    const { h, f } = await opened(w);
    const left = Date.now();
    await w.close("ABCD", f);
    vi.setSystemTime(left + RECONNECT_GRACE_MS + 60);
    await w.rooms.get("ABCD")!.room.alarm();
    expect(h.last("ended")).toEqual({
      t: "ended",
      result: "r",
      reason: "abandon",
    });
    expect(stateOf(h).away).toBeUndefined();
  });

  it("「结束对局」: only the player who stayed, only after 1.5 minutes", async () => {
    const w = world();
    const { h, f } = await opened(w);
    const fan = await w.join("ABCD", fans[0]!, { watch: true });
    // nobody is away: nothing to end
    await w.say("ABCD", h, { t: "end_game" });
    expect(h.last("error")?.code).toBe("cannot_end");
    const left = Date.now();
    await w.close("ABCD", f);
    vi.setSystemTime(left + AWAY_END_AFTER_MS - 1);
    await w.say("ABCD", h, { t: "end_game" });
    expect(h.messages().filter((m) => m.t === "error")).toHaveLength(2);
    expect(stateOf(h).status).toBe("playing");
    // a spectator can't
    vi.setSystemTime(left + AWAY_END_AFTER_MS);
    await w.say("ABCD", fan, { t: "end_game" });
    expect(fan.last("error")?.code).toBe("cannot_end");
    expect(h.last("ended")).toBeUndefined();
    // the host can now: the one who left loses
    await w.say("ABCD", h, { t: "end_game" });
    expect(h.last("ended")).toEqual({
      t: "ended",
      result: "r",
      reason: "abandon",
    });
    // once over, nothing more to end
    await w.say("ABCD", h, { t: "end_game" });
    expect(h.last("error")?.code).toBe("cannot_end");
  });

  it("a polling player counts as gone from their last poll", async () => {
    const w = world();
    await w.open("ABCD", host);
    const h = await w.join("ABCD", host, { ip: "10.0.0.1" });
    const first = Date.now();
    const res = await w.poll("ABCD", foe, { ip: "10.0.0.2" });
    expect(((await res.json()) as RoomPollResponse).state.status).toBe(
      "playing"
    );
    // stops polling; the sweep comes 40 s later
    vi.setSystemTime(first + 40_000);
    await w.rooms.get("ABCD")!.room.alarm();
    const gone = first + ROOM_POLL_TIMEOUT_MS;
    expect(h.last("presence")?.away?.b).toEqual({
      since: gone,
      until: gone + RECONNECT_GRACE_MS,
      endFrom: gone + AWAY_END_AFTER_MS,
    });
    // polls again: welcomed back in the reply
    vi.setSystemTime(first + 60_000);
    const again = (await (
      await w.poll("ABCD", foe, { ip: "10.0.0.2" })
    ).json()) as RoomPollResponse;
    expect(again.messages).toContainEqual({ t: "welcome_back" });
    expect(again.state.away).toBeUndefined();
    // and `end_game` over the polling endpoint is refused like a socket's
    const sent = (await (
      await w.post("ABCD", foe, { t: "end_game" })
    ).json()) as RoomPollResponse;
    expect(sent.messages[0]).toMatchObject({ t: "error", code: "cannot_end" });
  });

  it("older clients: `end_game` parses, the new fields are optional", () => {
    expect(
      clientMessageSchemaFor("chess").safeParse({ t: "end_game" }).success
    ).toBe(true);
    expect(
      clientMessageSchemaFor("xiangqi").safeParse({ t: "end_game", x: 1 })
        .success
    ).toBe(true);
  });
});

describe("一次只下一盘 (G1 phase 2)", () => {
  it("playing in one room: the invite link of another seats nobody, watching is fine; it says where", async () => {
    const w = world();
    const { h } = await playing(w);
    expect(await w.mine(host)).toMatchObject({ playing: "ABCD" });
    await w.open("EFGH", fans[0]!);
    await w.join("EFGH", fans[0]!, { ip: "10.2.0.1" });
    const there = await w.join("EFGH", host, { ip: "10.0.0.1" });
    expect(stateOf(there).you.side).toBeNull();
    expect(stateOf(there).you.elsewhere).toBe("ABCD");
    expect(stateOf(there).status).toBe("waiting");
    // a second page of the same person: still not seated
    const again = await w.join("EFGH", host, { ip: "10.0.0.1" });
    expect(stateOf(again).you.side).toBeNull();
    // 「坐下来下一盘」 is refused too
    await w.say("EFGH", there, { t: "sit" });
    expect(there.last("error")?.code).toBe("playing_elsewhere");
    expect(stateOf(there).you.side).toBeNull();
    // others never see where they play
    expect(JSON.stringify(stateOf(h))).not.toContain("elsewhere");
    // the game over there ends: come back in and sit down
    await w.say("ABCD", h, { t: "resign" });
    expect(await w.mine(host)).toEqual({ playing: null, last: null });
    await w.close("EFGH", there);
    await w.close("EFGH", again);
    const now = await w.join("EFGH", host, { ip: "10.0.0.1" });
    expect(stateOf(now).you.side).not.toBeNull();
    expect(stateOf(now).status).toBe("playing");
    expect(stateOf(now).you.elsewhere).toBeUndefined();
    expect(await w.mine(host)).toMatchObject({ playing: "EFGH" });
  });

  it("「认输那一盘，来这里」: resign from another room's page", async () => {
    const w = world();
    const { f } = await opened(w);
    const res = await w.resign("ABCD", host);
    expect(res.status).toBe(204);
    expect(f.last("ended")).toEqual({
      t: "ended",
      result: "b",
      reason: "resign",
    });
    expect((await w.mine(host)).playing).toBeNull();
    // nothing to resign (spectator / unknown): still 204, no harm
    expect((await w.resign("ABCD", fans[0]!)).status).toBe(204);
  });

  it("the game can't start when a player started another meanwhile (their seat is freed)", async () => {
    const w = world();
    // host sits in a waiting room XXXX (alone)…
    await w.open("XXXX", host);
    const hx = await w.join("XXXX", host, { ip: "10.0.0.1" });
    expect(stateOf(hx).you.side).toBe("r");
    // …then plays in ABCD on another page
    await w.open("ABCD", foe);
    await w.join("ABCD", foe, { ip: "10.0.0.2" });
    const h = await w.join("ABCD", host, { ip: "10.0.0.1" });
    expect(stateOf(h).status).toBe("playing");
    // someone takes the free seat of XXXX: no second game for host
    const fx = await w.join("XXXX", fans[1]!, { ip: "10.0.0.3" });
    expect(stateOf(fx).status).toBe("waiting");
    expect(stateOf(hx).you.side).toBeNull();
    expect(stateOf(hx).you.elsewhere).toBe("ABCD");
    expect((await w.mine(fans[1]!)).playing).toBeNull(); // claim given back
    expect((await w.mine(host)).playing).toBe("ABCD");
  });

  it("a rematch waits while one of them plays elsewhere", async () => {
    const w = world();
    const { h, f } = await playing(w);
    await w.say("ABCD", h, { t: "resign" });
    // foe plays in another room meanwhile (page still open here)
    await w.open("EFGH", fans[2]!);
    await w.join("EFGH", fans[2]!, { ip: "10.2.0.2" });
    await w.join("EFGH", foe, { ip: "10.0.0.2" });
    await w.say("ABCD", f, { t: "rematch" });
    await w.say("ABCD", h, { t: "rematch" });
    expect(stateOf(h).status).toBe("ended");
    expect(stateOf(h).rematch).toEqual({ r: true, b: false });
    expect(stateOf(f).you.elsewhere).toBeUndefined(); // still seated here
    expect((await w.mine(host)).playing).toBeNull();
  });

  it("a game that ends while you are away is told once (D); seen → gone", async () => {
    const w = world();
    const { h, f } = await opened(w);
    await w.close("ABCD", f);
    await w.say("ABCD", h, { t: "resign" });
    const theirs = await w.mine(foe);
    expect(theirs.playing).toBeNull();
    expect(theirs.last).toEqual({
      code: "ABCD",
      variant: "xiangqi",
      outcome: "win",
      reason: "resign",
      opponent: host.name,
      ply: 2,
      endedAt: Date.now(),
    });
    // the one who was there saw it: nothing to tell
    expect((await w.mine(host)).last).toBeNull();
    // and no ids in it
    expect(JSON.stringify(theirs)).not.toContain(host.id);
    await w.people.get(`p:${foe.id}`)!.obj.seen("ABCD");
    expect((await w.mine(foe)).last).toBeNull();
  });

  it("abandon: the one who left learns it when back on the home page", async () => {
    const w = world();
    const { f } = await opened(w);
    const left = Date.now();
    await w.close("ABCD", f);
    vi.setSystemTime(left + RECONNECT_GRACE_MS + 60);
    await w.rooms.get("ABCD")!.room.alarm();
    expect((await w.mine(foe)).last).toMatchObject({
      outcome: "loss",
      reason: "abandon",
    });
    expect((await w.mine(host)).last).toBeNull();
  });

  it("兜底过期: an old entry is checked with its room; an unreachable room is forgotten after 12 h", async () => {
    const w = world();
    await playing(w);
    const p = w.people.get(`p:${host.id}`)!.obj;
    // the room forgot the game (e.g. its storage was reset)
    w.rooms.get("ABCD")!.room["data"]!.status = "ended";
    expect((await p.current(host.id)).playing).toBe("ABCD"); // not old yet
    vi.setSystemTime(Date.now() + 10 * 60_000);
    expect((await p.current(host.id)).playing).toBeNull();
    // a room that can't be reached: kept, then forgotten
    expect(await p.play(host.id, "GONE")).toEqual({ ok: true });
    vi.setSystemTime(Date.now() + 11 * 60_000);
    expect((await p.current(host.id)).playing).toBe("GONE");
    expect(await p.play(host.id, "NEWR")).toEqual({ ok: false, code: "GONE" });
    vi.setSystemTime(Date.now() + 12 * 60 * 60_000);
    expect((await p.current(host.id)).playing).toBeNull();
    expect(await p.play(host.id, "NEWR")).toEqual({ ok: true });
  });

  it("gameFor: my game for the home page — names, the countdowns, no ids", async () => {
    const w = world();
    const { f } = await playing(w);
    const room = w.rooms.get("ABCD")!.room;
    expect(await room.gameFor(fans[0]!.id)).toBeNull();
    const left = Date.now();
    await w.close("ABCD", f);
    const mineNow = await room.gameFor(host.id);
    expect(mineNow).toMatchObject({
      code: "ABCD",
      variant: "xiangqi",
      ply: 0,
      side: "r",
      opponent: { name: foe.name, guest: true },
      timeControl: null,
      away: { foe: { since: left } },
    });
    expect(await room.gameFor(foe.id)).toMatchObject({
      side: "b",
      away: { me: { since: left } },
    });
    expect(JSON.stringify(mineNow)).not.toContain(foe.id);
    expect(JSON.stringify(mineNow)).not.toContain(host.id);
  });
});

describe("作废、长考上限、计不计入胜率 (G1 phase 3)", () => {
  const ann = who("acct-ann", false);
  const bob = who("acct-bob", false);
  /** Two accounts playing (ann hosts: red), both moved once. */
  async function accounts(
    w: ReturnType<typeof world>,
    opts: { ipA?: string; ipB?: string; devA?: string; devB?: string } = {},
    settings: Partial<RoomSettings> = {}
  ) {
    await w.open("ACCT", ann, settings);
    const a = await w.join("ACCT", ann, {
      ip: opts.ipA ?? "10.1.0.1",
      device: opts.devA ?? "dev-ann",
    });
    const b = await w.join("ACCT", bob, {
      ip: opts.ipB ?? "10.1.0.2",
      device: opts.devB ?? "dev-bob",
    });
    expect(stateOf(a).status).toBe("playing");
    expect(stateOf(a).you.side).toBe("r");
    return { a, b };
  }
  /** Ten moves each (not 「太短」), no repetition. */
  async function longGame(
    w: ReturnType<typeof world>,
    a: FakeSocket,
    b: FakeSocket
  ) {
    const red: [number, number, number, number][] = [
      [7, 2, 4, 2],
      [7, 0, 6, 2],
      [8, 0, 7, 0],
      [1, 0, 2, 2],
      [0, 0, 1, 0],
      [1, 2, 1, 5],
      [0, 3, 0, 4],
      [8, 3, 8, 4],
      [1, 0, 1, 1],
      [7, 0, 7, 1],
    ];
    const black: [number, number, number, number][] = [
      [7, 9, 6, 7],
      [1, 9, 2, 7],
      [8, 9, 7, 9],
      [0, 9, 1, 9],
      [7, 7, 7, 3],
      [0, 6, 0, 5],
      [8, 6, 8, 5],
      [1, 9, 1, 8],
      [7, 9, 7, 8],
      [3, 9, 4, 8],
    ];
    for (let i = 0; i < 10; i++) {
      vi.setSystemTime(Date.now() + 2000); // (message limits)
      const [x, y, tx, ty] = red[i]!;
      await w.say("ACCT", a, {
        t: "move",
        from: [x, y],
        to: [tx, ty],
        ply: 2 * i,
      });
      const [bx, by, btx, bty] = black[i]!;
      await w.say("ACCT", b, {
        t: "move",
        from: [bx, by],
        to: [btx, bty],
        ply: 2 * i + 1,
      });
    }
    expect(a.messages().filter((m) => m.t === "moved")).toHaveLength(20);
  }
  const move = (ply: number): ClientMessage =>
    ply % 2 === 0
      ? { t: "move", from: [7, 2], to: [4, 2], ply }
      : { t: "move", from: [7, 9], to: [6, 7], ply };

  it("B3 「取消对局」: resigning before both moved voids the game, for nobody", async () => {
    const w = world();
    const { a, b } = await accounts(w);
    await w.say("ACCT", a, move(0));
    await w.say("ACCT", b, { t: "resign" });
    expect(a.last("ended")).toEqual({
      t: "ended",
      result: "draw",
      reason: "aborted",
    });
    expect(records.games[0]).toMatchObject({
      reason: "aborted",
      counting: { counted: { r: false, b: false }, reason: "void" },
    });
    // the players are told; the home page note says 作废 (not 输了)
    expect(stateOf(a).counted?.reason).toBe("void");
  });

  it("B3: leaving before both moved voids it too (and a 0-move game is not stored)", async () => {
    const w = world();
    const { b } = await accounts(w);
    const left = Date.now();
    await w.close("ACCT", b);
    vi.setSystemTime(left + RECONNECT_GRACE_MS + 60);
    await w.rooms.get("ACCT")!.room.alarm();
    expect((await w.mine(ann)).last).toBeNull(); // ann was there
    expect((await w.mine(bob)).last).toMatchObject({
      outcome: "void",
      reason: "aborted",
    });
    expect(records.games).toHaveLength(0);
  });

  it("B4: both left → void; one of them back first → the other loses", async () => {
    const w = world();
    const { h, f } = await opened(w);
    const t0 = Date.now();
    await w.close("ABCD", h);
    vi.setSystemTime(t0 + 60_000);
    await w.close("ABCD", f);
    const room = w.rooms.get("ABCD")!.room;
    // host's 3 minutes are up, but foe was away by then too: wait
    vi.setSystemTime(t0 + RECONNECT_GRACE_MS + 100);
    await room.alarm();
    expect(room["data"]!.status).toBe("playing");
    // foe's 3 minutes too: void
    vi.setSystemTime(t0 + 60_000 + RECONNECT_GRACE_MS + 100);
    await room.alarm();
    expect(room["data"]!.reason).toBe("both_left");
    expect(room["data"]!.result).toBe("draw");
    expect((await w.mine(host)).last).toMatchObject({ outcome: "void" });
    expect((await w.mine(foe)).last).toMatchObject({ outcome: "void" });

    // again, but foe comes back before their own deadline: host loses
    const w2 = world();
    const o = await opened(w2);
    const t1 = Date.now();
    await w2.close("ABCD", o.h);
    vi.setSystemTime(t1 + 60_000);
    await w2.close("ABCD", o.f);
    vi.setSystemTime(t1 + RECONNECT_GRACE_MS + 100);
    await w2.rooms.get("ABCD")!.room.alarm();
    const back = await w2.join("ABCD", foe, { ip: "10.0.0.2" });
    expect(back.last("ended")).toEqual({
      t: "ended",
      result: "b",
      reason: "abandon",
    });
    expect(back.last("welcome_back")).toBeUndefined();
  });

  it("race: the other one leaving after the deadline does not void the loss", async () => {
    const w = world();
    const { h, f } = await opened(w);
    const t0 = Date.now();
    await w.close("ABCD", h);
    // the alarm is late; foe closes the page after host's deadline passed
    vi.setSystemTime(t0 + RECONNECT_GRACE_MS + 5_000);
    await w.close("ABCD", f);
    await w.rooms.get("ABCD")!.room.alarm();
    const d = w.rooms.get("ABCD")!.room["data"]!;
    expect(d.result).toBe("b");
    expect(d.reason).toBe("abandon");
  });

  it("race: a checkmate / resignation while the other is away is a normal result", async () => {
    const w = world();
    const { h, f } = await opened(w);
    await w.close("ABCD", f);
    await w.say("ABCD", h, { t: "resign" });
    const d = w.rooms.get("ABCD")!.room["data"]!;
    expect(d.reason).toBe("resign");
    expect(d.result).toBe("b");
  });

  it("B5: untimed, the side to move 10 minutes without moving → the other may end it (stalled)", async () => {
    const w = world();
    const { a, b } = await accounts(w);
    await w.say("ACCT", a, move(0));
    await w.say("ACCT", b, move(1));
    await w.say("ACCT", a, {
      t: "move",
      from: [1, 0],
      to: [2, 2],
      ply: 2,
    });
    const moved = Date.now();
    expect(stateOf(b).turnSince).toBeLessThanOrEqual(moved);
    // bob to move; ann waits
    vi.setSystemTime(moved + STALL_END_AFTER_MS - 1);
    await w.say("ACCT", a, { t: "end_game" });
    expect(a.last("error")?.code).toBe("cannot_end");
    vi.setSystemTime(moved + STALL_END_AFTER_MS);
    await w.say("ACCT", b, { t: "end_game" }); // the slow one can't
    expect(b.last("error")?.code).toBe("cannot_end");
    await w.say("ACCT", a, { t: "end_game" });
    expect(a.last("ended")).toEqual({
      t: "ended",
      result: "r",
      reason: "stalled",
    });
    expect(records.games[0]?.counting).toEqual({
      counted: { r: false, b: true },
      reason: "stalled",
    });
  });

  it("B5: not in timed games (the clock decides)", async () => {
    const w = world();
    const { a, b } = await accounts(
      w,
      {},
      { timeControl: { initialMs: 60 * 60_000, incrementMs: 0 } }
    );
    await w.say("ACCT", a, move(0));
    await w.say("ACCT", b, move(1));
    vi.setSystemTime(Date.now() + STALL_END_AFTER_MS + 1000);
    await w.say("ACCT", b, { t: "end_game" });
    expect(b.last("error")?.code).toBe("cannot_end");
    expect(stateOf(a).status).toBe("playing");
  });

  it("idle rule: untimed, nobody moves for a day → void, and out of 「正在对局」", async () => {
    const w = world();
    const { a, b } = await accounts(w);
    const { room, ctx } = w.rooms.get("ACCT")!;
    const start = room["data"]!.startedAt!;
    expect(live.writes.at(-1)?.row).toMatchObject({ status: "playing" });
    // the runtime: alarms fire on their own (refresh, idle deadline)
    const runAlarmsUntil = async (t: number) => {
      while (ctx.storage.alarm !== null && ctx.storage.alarm <= t) {
        vi.setSystemTime(ctx.storage.alarm);
        ctx.storage.alarm = null;
        await room.alarm();
      }
      vi.setSystemTime(t);
    };
    await runAlarmsUntil(start + IDLE_VOID_AFTER_MS - 1);
    expect(room["data"]!.status).toBe("playing");
    await runAlarmsUntil(start + IDLE_VOID_AFTER_MS + 50);
    const d = room["data"]!;
    expect(d.status).toBe("ended");
    expect(d.result).toBe("draw");
    expect(d.reason).toBe("aborted");
    expect(a.last("ended")).toEqual({
      t: "ended",
      result: "draw",
      reason: "aborted",
    });
    expect(b.last("ended")).toEqual({
      t: "ended",
      result: "draw",
      reason: "aborted",
    });
    expect(records.games).toHaveLength(0); // no move: not kept (as before)
    // the row is removed and not written again (nobody sits down: nothing listed)
    expect(live.removes.at(-1)?.code).toBe("ACCT");
    const writes = live.writes.length;
    await runAlarmsUntil(start + IDLE_VOID_AFTER_MS + 60 * 60_000);
    expect(live.writes).toHaveLength(writes);
  });

  it("idle rule: a move restarts the day (the game goes on)", async () => {
    const w = world();
    const { a, b } = await accounts(w);
    const { room, ctx } = w.rooms.get("ACCT")!;
    const start = room["data"]!.startedAt!;
    const moveAt = start + IDLE_VOID_AFTER_MS - 60_000;
    vi.setSystemTime(moveAt);
    await w.say("ACCT", a, move(0));
    expect(room["data"]!.turnSince).toBe(moveAt);
    const runAlarmsUntil = async (t: number) => {
      while (ctx.storage.alarm !== null && ctx.storage.alarm <= t) {
        vi.setSystemTime(ctx.storage.alarm);
        ctx.storage.alarm = null;
        await room.alarm();
      }
      vi.setSystemTime(t);
    };
    await runAlarmsUntil(start + IDLE_VOID_AFTER_MS + 1000);
    expect(room["data"]!.status).toBe("playing");
    expect(b.messages().some((m) => m.t === "ended")).toBe(false);
    await runAlarmsUntil(moveAt + IDLE_VOID_AFTER_MS + 50);
    expect(room["data"]!.status).toBe("ended");
    expect(room["data"]!.reason).toBe("aborted");
  });

  it("E: a short win does not count for the winner; the loss counts; told to the players only", async () => {
    const w = world();
    const { a, b } = await accounts(w);
    const fan = await w.join("ACCT", fans[0]!, { watch: true });
    await w.say("ACCT", a, move(0));
    await w.say("ACCT", b, move(1));
    await w.say("ACCT", b, { t: "resign" });
    expect(records.games[0]?.counting).toEqual({
      counted: { r: false, b: true },
      reason: "short",
    });
    expect(stateOf(a).counted).toEqual({
      counted: { r: false, b: true },
      reason: "short",
    });
    expect(stateOf(b).counted?.reason).toBe("short");
    expect(stateOf(fan).counted).toBeUndefined();
  });

  it("E: same network (also IPv6 /64) is remembered as a yes / no only; devices are tokens", async () => {
    const w = world();
    const { a, b } = await accounts(w, {
      ipA: "2001:db8:1:2::10",
      ipB: "2001:db8:1:2:aaaa::7",
    });
    await w.say("ACCT", a, move(0));
    await w.say("ACCT", b, move(1));
    await w.say("ACCT", a, { t: "resign" });
    expect(records.games[0]).toMatchObject({
      sameNet: true,
      devices: { r: "dev-ann", b: "dev-bob" },
    });
    // short comes first; the network is still recorded
    expect(records.games[0]?.counting).toMatchObject({ reason: "short" });
    // nothing about networks / devices / ids leaves the room
    const text = JSON.stringify([a.messages(), b.messages()]);
    expect(text).not.toContain("2001:db8");
    expect(text).not.toContain("dev-ann");
    expect(text).not.toContain(ann.id);
    expect(text).not.toContain(bob.id);
  });

  it("E: the pair's 4th game in a day: the winner does not count", async () => {
    const w = world();
    records.facts = { pairGamesBefore: 3, sameDevice: false };
    const { a, b } = await accounts(w);
    await longGame(w, a, b);
    await w.say("ACCT", b, { t: "resign" });
    expect(records.games[0]?.counting).toEqual({
      counted: { r: false, b: true },
      reason: "pair_limit",
    });
    expect(stateOf(a).counted?.reason).toBe("pair_limit");
  });

  it("E: a long game between two accounts on different networks counts for both", async () => {
    const w = world();
    const { a, b } = await accounts(w);
    await longGame(w, a, b);
    await w.say("ACCT", b, { t: "resign" });
    expect(records.games[0]?.counting).toEqual({
      counted: { r: true, b: true },
      reason: null,
    });
    expect(records.games[0]?.sameNet).toBe(false);
  });

  it("E: against a guest: listed apart, counts for neither", async () => {
    const w = world();
    await w.open("GST1", ann);
    const a = await w.join("GST1", ann, { ip: "10.1.0.1" });
    const g = await w.join("GST1", fans[3]!, { ip: "10.1.0.9" });
    await w.say("GST1", a, move(0));
    await w.say("GST1", g, move(1));
    await w.say("GST1", g, { t: "resign" });
    expect(records.games[0]?.counting).toEqual({
      counted: { r: false, b: false },
      reason: "guest",
    });
  });
});

describe("races around claiming a game (G1 phase 2 fix)", () => {
  it("two 「再来一局」 at once start one game, not two", async () => {
    const w = world();
    const { h, f } = await opened(w);
    await w.say("ABCD", h, { t: "resign" });
    await w.say("ABCD", f, { t: "rematch" });
    const room = w.rooms.get("ABCD")!.room;
    // the same player's two clicks, handled together
    await Promise.all([
      w.say("ABCD", h, { t: "rematch" }),
      w.say("ABCD", h, { t: "rematch" }),
    ]);
    expect(room["data"]!.round).toBe(2);
    expect(room["data"]!.status).toBe("playing");
    expect(stateOf(h).you.side).toBe("b"); // swapped once
  });
});

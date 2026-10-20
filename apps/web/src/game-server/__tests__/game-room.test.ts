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

vi.mock("../room-records", () => ({
  recordGame: async () => {},
  syncOpenRoom: async () => {},
}));
vi.mock("@papergenerals/auth", () => ({ getAuth: () => ({}) }));

import {
  type ClientMessage,
  ROOM_DENIED_CLOSE,
  type RoomPollResponse,
  type RoomSettings,
  roomSettingsSchema,
  SPECTATOR_LIMIT,
} from "@papergenerals/game";
import type { Identity } from "../identity";
import { GameRoom } from "../game-room";
import { PlayerRooms } from "../player-rooms";
import { PRESENCE_TTL_MS } from "../player-rooms-data";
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
    opts: { watch?: boolean; ip?: string } = {}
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

  return { env, people, rooms, open, join, say, close, poll, post, leave };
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

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(1_000_000);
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

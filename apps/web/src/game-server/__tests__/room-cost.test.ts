/**
 * What one room costs (C1, docs/评估-成本.md §3): typical games run through
 * the real GameRoom / PlayerRooms / D1 writes on a metered fake runtime
 * (cost-world.ts), with a virtual clock. Each scenario checks a budget, so
 * a change that makes rooms write more (or wake more) fails here.
 *
 * `PG_COST_OUT=/path/report.json pnpm --filter web test room-cost` also
 * writes every tally (the input of scripts/cost/model.mjs).
 */
import fs from "node:fs";
import {
  EMOTE_IDS,
  QUICK_CHAT_IDS,
  type RoomPollResponse,
  roomSettingsSchema,
  type RoomSettings,
  type ServerMessage,
} from "@papergenerals/game";
import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vite-plus/test";

vi.mock("@papergenerals/auth", () => ({ getAuth: () => ({}) }));

import { forgetServerTextFilter } from "@papergenerals/db/moderation";
import type { Identity } from "../identity";
import { costWorld, scriptedGame, type Tally } from "./cost-world";
import { type FakeSocket, installRuntime, who } from "./room-harness";

installRuntime();

const report: Record<string, Tally> = {};
afterAll(() => {
  if (process.env.PG_COST_OUT)
    fs.writeFileSync(process.env.PG_COST_OUT, JSON.stringify(report, null, 2));
});

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
  vi.setSystemTime(1_000_000);
  // The word filter's cache is per isolate: each scenario starts cold.
  forgetServerTextFilter();
});

/** The moderators' words, read for the chat filter (≤ 1 a minute per isolate). */
const moderationReads = (c: Tally) =>
  c["d1.kind.moderation_words select"] ?? 0;
afterEach(() => {
  vi.useRealTimers();
});

const SECOND = 1000;
const MINUTE = 60 * SECOND;

interface Scenario {
  /** Public (listed + 「正在对局」). */
  listed: boolean;
  /** Spectators over the game (the bench holds 8); some leave and others come. */
  spectators: number;
  /** Spectators who leave midway, replaced by as many newcomers. */
  churn?: number;
  /** Players (0–2) and spectators on the polling fallback (兼容模式). */
  pollingPlayers?: number;
  pollingSpectators?: number;
  /** Chat lines by the players / the spectators; bench reactions; chat stickers. */
  playerChat?: number;
  audienceChat?: number;
  reactions?: number;
  stickers?: number;
  /** Network blips: a player's socket drops and comes back 5 s later. */
  reconnects?: number;
  plies?: number;
  /** How long the game takes. */
  durationMs?: number;
  variant?: "chess" | "xiangqi";
}

/** Deterministic pseudo-random numbers. */
function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

/** Move times: plies spread over the game, 4–40 s apart, summing to `total`. */
function moveTimes(plies: number, total: number, rand: () => number) {
  const gaps = Array.from({ length: plies }, () => 4 + rand() * 36);
  const scale = total / gaps.reduce((a, b) => a + b, 0);
  let t = 0;
  return gaps.map((g) => (t += g * scale));
}

/**
 * Play one room from 「创建房间」 to the room's end (24 h after the game:
 * the idle alarm deletes it). Returns the tallies plus a few derived numbers.
 */
async function runScenario(name: string, sc: Scenario) {
  const w = costWorld();
  const rand = rng(42);
  const plies = sc.plies ?? 80;
  const total = sc.durationMs ?? 25 * MINUTE;
  const variant = sc.variant ?? "chess";
  const moves = scriptedGame(variant, plies);
  const host = who("host0001");
  const foe = who("foe00001");
  const settings: RoomSettings = roomSettingsSchema.parse({
    variant,
    listed: sc.listed,
  });

  // The timeline: [time, what] — run in time order.
  const timeline: [number, () => Promise<void>][] = [];
  const add = (t: number, fn: () => Promise<void>) => timeline.push([t, fn]);

  type Person = {
    identity: Identity;
    ip: string;
    polls: boolean;
    watch: boolean;
    ws: FakeSocket | null;
    side: "r" | "b" | null;
    /** When this person is in the room. */
    from: number;
    until: number;
  };
  const people: Person[] = [];
  const startAt = 60 * SECOND; // the foe arrives a minute after the host
  const endAt = startAt + total;
  const pollingPlayers = sc.pollingPlayers ?? 0;
  const person = (
    identity: Identity,
    i: number,
    from: number,
    until: number,
    polls: boolean,
    watch: boolean
  ) => {
    const p: Person = {
      identity,
      ip: `10.0.${i}.1`,
      polls,
      watch,
      ws: null,
      side: null,
      from,
      until,
    };
    people.push(p);
    return p;
  };
  const leaveAfter = endAt + 40 * SECOND;
  const hostP = person(
    host,
    0,
    2 * SECOND,
    leaveAfter,
    pollingPlayers >= 1,
    false
  );
  const foeP = person(
    foe,
    1,
    startAt,
    leaveAfter + 20 * SECOND,
    pollingPlayers >= 2,
    false
  );
  const churn = sc.churn ?? 0;
  const pollSpect = sc.pollingSpectators ?? 0;
  for (let i = 0; i < sc.spectators; i++) {
    const from = startAt + 30 * SECOND + rand() * 5 * MINUTE;
    const leavesEarly = i < churn;
    const until = leavesEarly
      ? startAt + total / 2
      : endAt + 30 * SECOND + rand() * 30 * SECOND;
    person(
      who(`fan${String(i).padStart(5, "0")}`),
      10 + i,
      from,
      until,
      i >= sc.spectators - pollSpect,
      true
    );
    if (leavesEarly)
      person(
        who(`new${String(i).padStart(5, "0")}`),
        40 + i,
        startAt + total / 2 + 30 * SECOND,
        endAt + 45 * SECOND,
        false,
        true
      );
  }

  const sideOfState = (msgs: ServerMessage[]) =>
    msgs.filter((m) => m.t === "state").at(-1)?.state.you.side ?? null;

  const enter = async (p: Person) => {
    if (p.polls) {
      const res = await w.poll(p.identity, { watch: p.watch, ip: p.ip });
      const body = (await res.json()) as RoomPollResponse;
      p.side = body.state.you.side;
    } else {
      p.ws = await w.connect(p.identity, { watch: p.watch, ip: p.ip });
      p.side = p.ws ? sideOfState(p.ws.messages()) : null;
    }
  };
  const say = async (p: Person, msg: unknown) => {
    if (p.polls) await w.post(p.identity, msg);
    else if (p.ws) await w.send(p.ws, msg);
  };

  add(0, () => w.create(host, settings));
  for (const p of people) {
    add(p.from, () => enter(p));
    // Socket: keep-alive pings every 30 s (auto-answered); polling: every 5 s.
    const step = p.polls ? 5 * SECOND : 30 * SECOND;
    for (let t = p.from + step; t < p.until; t += step)
      add(t, async () => {
        if (p.polls) {
          await w.poll(p.identity, { watch: p.watch, ip: p.ip });
        } else if (p.ws) w.heartbeat();
      });
    add(p.until, async () => {
      if (p.ws) await w.close(p.ws);
      p.ws = null;
      // a poller just stops polling (the room's sweep notices)
      p.polls = false;
    });
  }
  // the players' side is only known once both sat down
  const mover = (ply: number) => {
    const side = ply % 2 === 0 ? "r" : "b";
    return [hostP, foeP].find((p) => p.side === side)!;
  };
  for (const [ply, t] of moveTimes(plies, total, rand).entries()) {
    add(startAt + t, async () => {
      const m = moves[ply]!;
      await say(mover(ply), { t: "move", ...m, ply });
    });
  }
  let playedTo = 0;
  add(endAt + 3 * SECOND, async () => {
    playedTo = (w.room as unknown as { game: { moves: unknown[] } }).game.moves
      .length;
    await say(mover(plies), { t: "resign" });
  });
  // a network blip: the socket drops, the page reconnects 5 s later
  for (let i = 0; i < (sc.reconnects ?? 0); i++) {
    const p = i % 2 ? foeP : hostP;
    const t = startAt + ((i + 1) * total) / ((sc.reconnects ?? 0) + 1);
    add(t, async () => {
      if (p.ws) await w.close(p.ws);
    });
    add(t + 5 * SECOND, async () => {
      if (!p.polls) p.ws = await w.connect(p.identity, { ip: p.ip });
    });
  }
  // chat and stickers, spread over the game
  const spectatorsAt = (t: number) =>
    people.filter((p) => p.watch && p.from < t && p.until > t);
  for (let i = 0; i < (sc.playerChat ?? 0); i++) {
    const t = startAt + rand() * total;
    add(t, () =>
      say(
        i % 2 ? foeP : hostP,
        i % 3
          ? { t: "quick", id: QUICK_CHAT_IDS[i % QUICK_CHAT_IDS.length] }
          : { t: "chat", text: "好棋！" }
      )
    );
  }
  for (let i = 0; i < (sc.audienceChat ?? 0); i++) {
    const t = startAt + 6 * MINUTE + rand() * (total - 6 * MINUTE);
    add(t, async () => {
      const here = spectatorsAt(t);
      if (here.length)
        await say(here[i % here.length]!, { t: "chat", text: "加油" });
    });
  }
  // reactions come in bursts (a good move: a few spectators at once)
  const reactions = sc.reactions ?? 0;
  for (let i = 0; i < reactions;) {
    const t = startAt + 6 * MINUTE + rand() * (total - 6 * MINUTE);
    const n = Math.min(reactions - i, 1 + Math.floor(rand() * 4));
    for (let k = 0; k < n; k++, i++)
      add(t + k * 200, async () => {
        const here = spectatorsAt(t);
        if (here.length)
          await say(here[k % here.length]!, {
            t: "emote",
            id: EMOTE_IDS[(i + k) % EMOTE_IDS.length],
          });
      });
  }
  for (let i = 0; i < (sc.stickers ?? 0); i++) {
    const t = startAt + rand() * total;
    add(t, async () => {
      const here = spectatorsAt(t);
      const p = i % 3 === 0 || !here.length ? hostP : here[i % here.length]!;
      await say(p, {
        t: "emote",
        id: EMOTE_IDS[i % EMOTE_IDS.length],
        chat: true,
      });
    });
  }

  timeline.sort((a, b) => a[0] - b[0]);
  for (const [t, fn] of timeline) {
    await w.at(t);
    await fn();
  }
  // …until the room forgets itself (the idle TTL alarm, 24 h)
  await w.at(endAt + 25 * 60 * MINUTE);
  w.dispose();
  const counts: Tally = { ...w.meter.counts, "out.wsMessages": w.outgoing() };
  report[name] = counts;
  return { m: w.meter, counts, w, playedTo, endedAs: w.ctx.storage.map.size };
}

/** Billed DO requests (the runtime's: WebSocket messages 20 : 1). */
const doRequests = (c: Tally) =>
  (c["do.room.event.fetch"] ?? 0) +
  (c["do.room.event.rpc"] ?? 0) +
  (c["do.room.event.alarm"] ?? 0) +
  (c["do.players.rpc"] ?? 0) +
  (c["do.players.alarm"] ?? 0) +
  (c["do.room.wsIn"] ?? 0) / 20;

describe("what one room costs", () => {
  it("2 players, WebSocket, private: 80 moves in 25 minutes", async () => {
    const { counts, playedTo, endedAs } = await runScenario("ws-private", {
      listed: false,
      spectators: 0,
      playerChat: 6,
      reconnects: 1,
    });
    expect(playedTo).toBe(80);
    expect(endedAs).toBe(0); // the room deleted itself
    expect(counts["do.room.wsIn"]).toBe(80 + 1 + 6);
    // the room's own storage: about one row per move and little else
    expect(counts["do.room.rowsWritten"]).toBeLessThanOrEqual(120);
    expect(
      (counts["d1.statements"] ?? 0) - moderationReads(counts)
    ).toBeLessThanOrEqual(2);
    // free chat lines: at most one read of the word list a minute
    expect(moderationReads(counts)).toBeGreaterThan(0);
    expect(moderationReads(counts)).toBeLessThanOrEqual(2);
    expect(doRequests(counts)).toBeLessThanOrEqual(40);
  });

  it("public game with 8 spectators (2 swap), chat, reactions, stickers", async () => {
    const { counts, playedTo } = await runScenario("ws-public-audience", {
      listed: true,
      spectators: 8,
      churn: 2,
      playerChat: 10,
      audienceChat: 30,
      reactions: 40,
      stickers: 6,
      reconnects: 1,
    });
    expect(playedTo).toBe(80);
    // 「正在对局」: a write per 30 s at most, not one per move; the alarm
    // only after a 30 s grace (C1 3A: 56 → 46 writes, 268 → 216 rows)
    expect(counts["d1.kind.live_games update"] ?? 0).toBeLessThanOrEqual(55);
    expect(counts["do.room.rowsWritten"]).toBeLessThanOrEqual(300);
    expect(counts["wait.timerMs"] ?? 0).toBeLessThanOrEqual(40 * SECOND);
    // 34 free chat lines over 25 minutes: ≤ 1 word-list read a minute
    expect(moderationReads(counts)).toBeLessThanOrEqual(25);
  });

  it("public game, no spectators", async () => {
    const { counts } = await runScenario("ws-public", {
      listed: true,
      spectators: 0,
      playerChat: 6,
      reconnects: 1,
    });
    // C1 3A: 50 → 37 writes, 206 → 155 rows, 54 → 34 alarms
    expect(counts["d1.kind.live_games update"] ?? 0).toBeLessThanOrEqual(45);
    expect(counts["do.room.rowsWritten"]).toBeLessThanOrEqual(190);
    expect(counts["do.room.event.alarm"] ?? 0).toBeLessThanOrEqual(42);
  });

  it("2 players on the polling fallback (兼容模式)", async () => {
    const { counts, m } = await runScenario("poll-private", {
      listed: false,
      spectators: 0,
      pollingPlayers: 2,
      playerChat: 6,
    });
    // every 5 s each: ~600 polls in 25 minutes, each a Worker + DO request
    expect(m.get("worker.poll.state")).toBeGreaterThan(550);
    expect(counts["do.room.rowsWritten"]).toBeLessThanOrEqual(200);
  });

  it("public game with 8 spectators, 2 of them polling", async () => {
    const { m } = await runScenario("ws-public-audience-2poll", {
      listed: true,
      spectators: 8,
      churn: 2,
      pollingSpectators: 2,
      playerChat: 10,
      audienceChat: 30,
      reactions: 40,
      stickers: 6,
      reconnects: 1,
    });
    expect(m.get("worker.poll.state")).toBeGreaterThan(500);
  });

  it("a room nobody joins (the host waits 3 minutes and leaves)", async () => {
    const w = costWorld();
    const host = who("host0001");
    await w.create(host, roomSettingsSchema.parse({ listed: true }));
    await w.at(2 * SECOND);
    const ws = await w.connect(host, { ip: "10.0.0.1" });
    for (let t = 32; t < 180; t += 30) {
      await w.at(t * SECOND);
      w.heartbeat();
    }
    await w.at(180 * SECOND);
    await w.close(ws!);
    await w.at(25 * 60 * MINUTE);
    w.dispose();
    report["ws-empty-room"] = {
      ...w.meter.counts,
      "out.wsMessages": w.outgoing(),
    };
    expect(w.ctx.storage.map.size).toBe(0);
    expect(w.meter.get("do.room.rowsWritten")).toBeLessThanOrEqual(12);
  });
});

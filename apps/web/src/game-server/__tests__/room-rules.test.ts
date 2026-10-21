/** The plain rules of 观战 W1: room-access.ts, room-limits.ts, player-rooms-data.ts. */
import { describe, expect, it } from "vite-plus/test";
import { normalizeRoomSettings, SPECTATOR_LIMIT } from "@papergenerals/game";
import {
  addHosting,
  emptyRecord,
  enter,
  HOSTING_TTL_MS,
  hostingOf,
  isEmpty,
  LAST_GAME_TTL_MS,
  lastExpiry,
  leave,
  needsCheck,
  PLAYING_CHECK_MS,
  PLAYING_TTL_MS,
  playingElsewhere,
  type PresenceRecord,
  PRESENCE_TTL_MS,
  prune,
  removeHosting,
  seenLast,
  startPlaying,
  stopPlaying,
} from "../player-rooms-data";
import {
  admit,
  banActive,
  banFor,
  cooldownBan,
  COOLDOWN_MS,
  kickBan,
  kickRefusal,
} from "../room-access";
import { newKeySalt, personKey } from "../person-key";
import { freshRoom, startGame, startRematch } from "../room-data";
import {
  ConnectionLimiter,
  messageKind,
  pollTooSoon,
  REJECTS_BEFORE_CUT,
  SlidingWindow,
  TokenBucket,
} from "../room-limits";

const room = (over: Record<string, unknown> = {}) =>
  freshRoom(
    "ABCD",
    normalizeRoomSettings({
      hostSide: "r",
      timeControl: null,
      allowCustomPieces: true,
      listed: true,
      ...over,
    }),
    "host",
    1000
  );
const seat = (id: string) => ({
  id,
  name: id,
  image: null,
  avatar: { v: 1 } as never,
  guest: true,
});
const none = new Set<string>();
const guest = (id: string, ip = "1.1.1.1") => ({ id, guest: true, ip });

describe("admission", () => {
  it("the watch link never seats; an ordinary link takes a free seat", () => {
    const d = room();
    expect(admit(d, guest("a"), { watch: true, spectators: none })).toEqual({
      ok: true,
      role: "spectator",
    });
    expect(admit(d, guest("a"), { watch: false, spectators: none })).toEqual({
      ok: true,
      role: "seat",
    });
  });

  it("players come back whatever the bench; spectators up to the limit", () => {
    const d = room();
    d.seats = { r: seat("host"), b: seat("b") };
    startGame(d, 2000);
    const full = new Set(
      Array.from({ length: SPECTATOR_LIMIT }, (_, i) => `s${i}`)
    );
    expect(admit(d, guest("b"), { watch: true, spectators: full })).toEqual({
      ok: true,
      role: "player",
      side: "b",
    });
    expect(admit(d, guest("s3"), { watch: false, spectators: full }).ok).toBe(
      true
    );
    expect(admit(d, guest("new"), { watch: false, spectators: full })).toEqual({
      ok: false,
      denied: { code: "spectators_full", limit: SPECTATOR_LIMIT },
    });
  });

  it("允许观战 off: no spectators (the host may still look)", () => {
    const d = room({ allowSpectators: false });
    d.seats = { r: seat("host"), b: seat("b") };
    startGame(d);
    expect(admit(d, guest("x"), { watch: false, spectators: none })).toEqual({
      ok: false,
      denied: { code: "no_spectators" },
    });
    d.seats.r = seat("other");
    expect(admit(d, guest("host"), { watch: false, spectators: none }).ok).toBe(
      true
    );
  });

  it("older settings without allowSpectators allow spectators", () => {
    const d = room();
    delete (d.settings as { allowSpectators?: boolean }).allowSpectators;
    d.seats = { r: seat("host"), b: seat("b") };
    expect(admit(d, guest("x"), { watch: false, spectators: none }).ok).toBe(
      true
    );
  });
});

describe("kicks and cool-downs", () => {
  it("kicked during a game: until it ends", () => {
    const d = room();
    d.seats = { r: seat("host"), b: seat("b") };
    startGame(d);
    const ban = kickBan(d, "x", ["9.9.9.9", "9.9.9.9", ""]);
    expect(ban.ips).toEqual(["9.9.9.9"]);
    d.bans = [ban];
    expect(banActive(ban, d)).toBe(true);
    expect(banFor(d, guest("x", "5.5.5.5"), false)).toBe(ban);
    // a new guest id from the same IP
    expect(banFor(d, guest("y", "9.9.9.9"), false)).toBe(ban);
    // …unless they are seated (the opponent on the same Wi-Fi)
    expect(banFor(d, guest("b", "9.9.9.9"), true)).toBeNull();
    // accounts are not matched by IP
    expect(banFor(d, { id: "u", guest: false, ip: "9.9.9.9" }, false)).toBe(
      null
    );
    expect(
      admit(d, guest("y", "9.9.9.9"), { watch: true, spectators: none })
    ).toEqual({ ok: false, denied: { code: "kicked" } });
    d.status = "ended";
    expect(banActive(ban, d)).toBe(false);
  });

  it("kicked after a game: until the next one starts", () => {
    const d = room();
    d.seats = { r: seat("host"), b: seat("b") };
    startGame(d);
    d.status = "ended";
    const ban = kickBan(d, "x", []);
    expect(banActive(ban, d)).toBe(true);
    startRematch(d);
    expect(banActive(ban, d)).toBe(false);
  });

  it("only the host kicks, only spectators", () => {
    const d = room();
    d.seats = { r: seat("host"), b: seat("b") };
    expect(kickRefusal(d, "b", "x")).toBe("not_host");
    expect(kickRefusal(d, "host", "b")).toBe("not_spectator");
    expect(kickRefusal(d, "host", "host")).toBe("not_spectator");
    expect(kickRefusal(d, "host", "x")).toBeNull();
    d.hostId = null;
    expect(kickRefusal(d, "host", "x")).toBe("not_host");
  });

  it("a cool-down lasts 5 minutes, also for seated players", () => {
    const d = room();
    d.seats = { r: seat("host"), b: seat("b") };
    const ban = cooldownBan("b", ["1.1.1.1"], 10_000);
    d.bans = [ban];
    expect(
      admit(d, guest("b"), { watch: false, spectators: none, now: 10_001 })
    ).toEqual({
      ok: false,
      denied: { code: "cooldown", until: 10_000 + COOLDOWN_MS },
    });
    expect(
      admit(d, guest("b"), {
        watch: false,
        spectators: none,
        now: 10_000 + COOLDOWN_MS,
      }).ok
    ).toBe(true);
  });

  it("person keys: stable per room, salted, no ids in them", () => {
    const salt = newKeySalt();
    expect(salt).toMatch(/^[0-9a-f]{24}$/);
    expect(newKeySalt()).not.toBe(salt);
    const k = personKey(salt, "guest:secret-guest-id");
    expect(k).toBe(personKey(salt, "guest:secret-guest-id"));
    expect(k).not.toBe(personKey(newKeySalt(), "guest:secret-guest-id"));
    expect(k).not.toContain("secret");
    expect(k.length).toBeLessThanOrEqual(32);
    const keys = new Set(
      Array.from({ length: 2000 }, (_, i) => personKey(salt, `guest:${i}`))
    );
    expect(keys.size).toBe(2000);
  });
});

describe("per-connection limits", () => {
  it("token bucket: a burst, then the refill rate", () => {
    const b = new TokenBucket(5, 1, 0);
    for (let i = 0; i < 5; i++) expect(b.take(0)).toBe(true);
    expect(b.take(0)).toBe(false);
    expect(b.take(999)).toBe(false);
    expect(b.take(1000)).toBe(true);
    expect(b.take(10_000)).toBe(true);
  });

  it("chat and other actions have separate buckets", () => {
    const l = new ConnectionLimiter(0);
    for (let i = 0; i < 5; i++) expect(l.allow("chat", 0)).toBe(true);
    expect(l.allow("chat", 0)).toBe(false);
    for (let i = 0; i < 10; i++) expect(l.allow("other", 0)).toBe(true);
    expect(l.allow("other", 0)).toBe(false);
    expect(l.allow("other", 100)).toBe(true);
    expect(messageKind({ t: "quick" })).toBe("chat");
    expect(messageKind({ t: "move" })).toBe("other");
  });

  it(`${REJECTS_BEFORE_CUT} refusals within a minute cut the connection`, () => {
    const l = new ConnectionLimiter(0);
    for (let i = 1; i < REJECTS_BEFORE_CUT; i++)
      expect(l.refused(i * 2000)).toBe(false);
    expect(l.refused(REJECTS_BEFORE_CUT * 2000 + 100_000)).toBe(false);
    const m = new ConnectionLimiter(0);
    for (let i = 1; i < REJECTS_BEFORE_CUT; i++) m.refused(i * 100);
    expect(m.refused(REJECTS_BEFORE_CUT * 100)).toBe(true);
  });

  it("sliding window (kicks: 10 a minute)", () => {
    const w = new SlidingWindow(10, 60_000);
    for (let i = 0; i < 10; i++) expect(w.allow(i)).toBe(true);
    expect(w.allow(59_000)).toBe(false);
    expect(w.allow(60_000)).toBe(true);
  });

  it("poll gap: players 1.5 s, spectators 3 s", () => {
    expect(pollTooSoon(undefined, true, 0)).toBe(false);
    expect(pollTooSoon(0, true, 1499)).toBe(true);
    expect(pollTooSoon(0, true, 1500)).toBe(false);
    expect(pollTooSoon(0, false, 2999)).toBe(true);
    expect(pollTooSoon(0, false, 3000)).toBe(false);
  });
});

describe("PlayerRooms record", () => {
  it("three rooms; the same room again only refreshes; leaving frees a place", () => {
    const rec = emptyRecord();
    expect(enter(rec, "A", true, 3, 0).ok).toBe(true);
    expect(enter(rec, "B", false, 3, 1).ok).toBe(true);
    expect(enter(rec, "C", false, 3, 2).ok).toBe(true);
    expect(enter(rec, "A", false, 3, 3).ok).toBe(true);
    // seated stays seated when the same room is entered again
    expect(rec.rooms.A?.seated).toBe(true);
    const r = enter(rec, "D", false, 3, 4);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.limit).toBe(3);
      expect(r.rooms.map((x) => x.code)).toEqual(["A", "C", "B"]);
    }
    expect(leave(rec, "B")).toBe(true);
    expect(leave(rec, "B")).toBe(false);
    expect(enter(rec, "D", false, 3, 5).ok).toBe(true);
  });

  it("entries expire after 6 hours; empty records can be forgotten", () => {
    const rec = emptyRecord();
    enter(rec, "A", false, 3, 0);
    expect(lastExpiry(rec)).toBe(PRESENCE_TTL_MS);
    expect(prune(rec, PRESENCE_TTL_MS - 1)).toBe(false);
    expect(prune(rec, PRESENCE_TTL_MS)).toBe(true);
    expect(isEmpty(rec)).toBe(true);
    expect(lastExpiry(rec)).toBeNull();
  });

  it("IP entries are per room and person", () => {
    const rec = emptyRecord();
    for (let i = 0; i < 12; i++)
      expect(enter(rec, `R${i}|p${i}`, false, 12, i).ok).toBe(true);
    expect(enter(rec, "R0|other", false, 12, 20).ok).toBe(false);
    expect(enter(rec, "R0|p0", false, 12, 20).ok).toBe(true);
  });

  it("waiting rooms a person created: listed, removed, expiring", () => {
    const rec = emptyRecord();
    addHosting(rec, "A", 0);
    addHosting(rec, "B", 10);
    expect(hostingOf(rec, 20)).toEqual(["B", "A"]);
    expect(removeHosting(rec, "A")).toBe(true);
    expect(hostingOf(rec, 20)).toEqual(["B"]);
    expect(hostingOf(rec, 10 + HOSTING_TTL_MS)).toEqual([]);
    expect(isEmpty(rec)).toBe(true);
  });

  it("one game at a time (G1): start, refuse another, stop, the unseen result", () => {
    const rec = emptyRecord();
    expect(startPlaying(rec, "A", 0)).toEqual({ ok: true });
    expect(startPlaying(rec, "A", 100)).toEqual({ ok: true }); // a rematch: same room
    expect(rec.playing).toEqual({ code: "A", since: 0, checkedAt: 100 });
    expect(startPlaying(rec, "B", 200)).toEqual({ ok: false, code: "A" });
    expect(playingElsewhere(rec, "A", 200)).toBeNull();
    expect(playingElsewhere(rec, "B", 200)?.code).toBe("A");
    expect(isEmpty(rec)).toBe(false);
    const last = {
      code: "A",
      variant: "chess" as const,
      outcome: "loss" as const,
      reason: "abandon" as const,
      opponent: "Mia",
      ply: 12,
      endedAt: 300,
    };
    expect(stopPlaying(rec, "B", null)).toBe(false); // not that game
    expect(stopPlaying(rec, "A", last)).toBe(true);
    expect(rec.playing).toBeUndefined();
    expect(rec.last).toEqual(last);
    expect(lastExpiry(rec)).toBe(300 + LAST_GAME_TTL_MS);
    // a new game elsewhere keeps the note; the same room again drops it
    expect(startPlaying(rec, "B", 400)).toEqual({ ok: true });
    expect(rec.last).toEqual(last);
    expect(seenLast(rec, "B")).toBe(false);
    expect(seenLast(rec, "A")).toBe(true);
    expect(stopPlaying(rec, "B", null)).toBe(true);
    expect(isEmpty(rec)).toBe(true);
  });

  it("兜底过期: checked after 10 minutes, forgotten 12 hours after the last confirmation", () => {
    const rec = emptyRecord();
    startPlaying(rec, "A", 0);
    expect(needsCheck(rec.playing!, PLAYING_CHECK_MS - 1)).toBe(false);
    expect(needsCheck(rec.playing!, PLAYING_CHECK_MS)).toBe(true);
    expect(lastExpiry(rec)).toBe(PLAYING_TTL_MS);
    expect(prune(rec, PLAYING_TTL_MS - 1)).toBe(false);
    expect(prune(rec, PLAYING_TTL_MS)).toBe(true);
    expect(rec.playing).toBeUndefined();
    expect(isEmpty(rec)).toBe(true);
  });

  it("records stored before G1 phase 2 (no playing / last) keep working", () => {
    const rec: PresenceRecord = JSON.parse(
      JSON.stringify({
        rooms: { A: { until: 1000, seated: true } },
        hosting: { A: 2000 },
      })
    );
    expect(playingElsewhere(rec, "B", 0)).toBeNull();
    expect(prune(rec, 0)).toBe(false);
    expect(lastExpiry(rec)).toBe(2000);
    expect(seenLast(rec, "A")).toBe(false);
    expect(stopPlaying(rec, "A", null)).toBe(false);
    expect(startPlaying(rec, "A", 0)).toEqual({ ok: true });
  });
});

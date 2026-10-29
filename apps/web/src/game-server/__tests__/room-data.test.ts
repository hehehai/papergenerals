import { describe, expect, it } from "vite-plus/test";
import {
  avatarFromSeed,
  normalizeRoomSettings,
  RECONNECT_GRACE_MS,
  STALL_END_AFTER_MS,
} from "@papergenerals/game";
import {
  awayInfo,
  deadlineOutcome,
  directoryEntry,
  endableBy,
  idleVoidAt,
  IDLE_VOID_AFTER_MS,
  markAway,
  flaggedSide,
  freshRoom,
  nextAlarmAt,
  ROOM_TTL_MS,
  seatFor,
  sideOf,
  startGame,
  startRematch,
  stallFrom,
  timeControlLabel,
} from "../room-data";

const who = (id: string, guest = true) => ({
  id,
  name: id,
  image: null,
  avatar: avatarFromSeed(id),
  guest,
});

const room = (over: Record<string, unknown> = {}) =>
  freshRoom(
    "ABCD",
    normalizeRoomSettings({
      hostSide: "r",
      timeControl: { initialMs: 300_000, incrementMs: 3000 },
      allowCustomPieces: true,
      listed: true,
      ...over,
    }),
    "host",
    1000
  );

describe("room data", () => {
  it("a fresh room waits, expires in a day", () => {
    const d = room();
    expect(d.status).toBe("waiting");
    expect(d.expiresAt).toBe(1000 + ROOM_TTL_MS);
    expect(d.round).toBe(1);
  });

  it("seats: the host's side, the guest keeps it free, spectators after", () => {
    const d = room({ hostSide: "b" });
    // a guest arrives first: the host's side (black) stays free
    expect(seatFor(d, "guest")).toBe("r");
    d.seats.r = who("guest");
    expect(seatFor(d, "host")).toBe("b");
    d.seats.b = who("host");
    expect(sideOf(d, "host")).toBe("b");
    expect(seatFor(d, "third")).toBeNull();
    startGame(d, 5000);
    expect(seatFor(d, "late")).toBeNull();
    // random host side
    const r = room({ hostSide: "random" });
    expect(seatFor(r, "host", () => "b")).toBe("b");
  });

  it("a game starts with full clocks; a rematch swaps sides", () => {
    const d = room();
    d.seats = { r: who("host"), b: who("guest") };
    startGame(d, 5000);
    expect(d.status).toBe("playing");
    expect(d.clocks).toEqual({ r: 300_000, b: 300_000, since: 5000 });
    d.status = "ended";
    d.rematch = { r: true, b: true };
    startRematch(d, 9000);
    expect(d.round).toBe(2);
    expect(d.seats.r?.id).toBe("guest");
    expect(d.rematch).toEqual({ r: false, b: false });
    expect(d.startedAt).toBe(9000);
  });

  it("flags the side to move whose time is up", () => {
    const clocks = { r: 1000, b: 5000, since: 0 };
    expect(flaggedSide(clocks, "r", 999)).toBeNull();
    expect(flaggedSide(clocks, "r", 1000)).toBe("r");
    expect(flaggedSide(clocks, "b", 1000)).toBeNull();
    expect(flaggedSide({ ...clocks, since: null }, "r", 9e9)).toBeNull();
    expect(flaggedSide(null, "r", 0)).toBeNull();
  });

  it("the next alarm: the flag, deadlines, the TTL, the poller sweep", () => {
    const d = room();
    expect(nextAlarmAt(d, "r", null, 2000)).toBe(1000 + ROOM_TTL_MS);
    d.seats = { r: who("host"), b: who("guest") };
    startGame(d, 5000);
    expect(nextAlarmAt(d, "r", null)).toBe(5000 + 300_000 + 50);
    d.awayDeadline.b = 6000;
    expect(nextAlarmAt(d, "r", null, 5000)).toBe(6050);
    // a passed deadline waiting for the other one (both away): not again
    expect(nextAlarmAt(d, "r", null, 7000)).toBe(5000 + 300_000 + 50);
    d.awayDeadline.r = 200_000;
    expect(nextAlarmAt(d, "r", null, 7000)).toBe(200_050); // (no flag while both away)
    d.awayDeadline.r = null;
    // pollers: never sooner than the sweep interval
    expect(nextAlarmAt(d, "r", 5000, 5000)).toBe(6050);
  });

  it("listed while waiting with one player", () => {
    const d = room();
    expect(directoryEntry(d)).toBeNull();
    d.seats.r = who("host");
    expect(directoryEntry(d)).toEqual({ host: d.seats.r, openSide: "b" });
    expect(directoryEntry(d, true)).toBeNull();
    d.settings = { ...d.settings, listed: false };
    expect(directoryEntry(d)).toBeNull();
    expect(timeControlLabel({ initialMs: 300_000, incrementMs: 3000 })).toBe(
      "5+3"
    );
    expect(timeControlLabel(null)).toBeNull();
  });

  it("away: a 3-minute deadline, the earliest kept; 「结束对局」 from 1.5 minutes", () => {
    const d = room();
    markAway(d, "b", 2000); // not playing: nothing
    expect(d.awayDeadline.b).toBeNull();
    d.seats = { r: who("host"), b: who("guest") };
    startGame(d, 5000);
    markAway(d, "b", 10_000);
    markAway(d, "b", 20_000); // a later goodbye keeps the first deadline
    expect(d.awayDeadline.b).toBe(190_000);
    expect(awayInfo(d)).toEqual({
      b: { since: 10_000, until: 190_000, endFrom: 100_000 },
    });
    expect(endableBy(d, "r", "r", 99_999)).toBeNull();
    expect(endableBy(d, "r", "r", 100_000)).toEqual({
      loser: "b",
      reason: "abandon",
    });
    expect(endableBy(d, "b", "r", 100_000)).toBeNull(); // the one away
    // both away: nobody here to end it
    markAway(d, "r", 50_000);
    expect(endableBy(d, "r", "r", 150_000)).toBeNull();
    d.status = "ended";
    expect(awayInfo(d)).toEqual({});
  });

  it("deadlines in a fixed order: who left first, were both away, the flag (G1 phase 3)", () => {
    const G = RECONNECT_GRACE_MS;
    const d = room();
    d.seats = { r: who("host"), b: who("guest") };
    startGame(d, 0);
    // nobody away, no flag: nothing
    expect(deadlineOutcome(d, null, 1000)).toBeNull();
    // the flag fell: timeout
    expect(deadlineOutcome(d, "r", 1000)).toEqual({
      kind: "timeout",
      side: "r",
    });
    // b left at 10 s; r here → b loses at 10 s + 3 min
    markAway(d, "b", 10_000);
    expect(deadlineOutcome(d, null, 10_000 + G - 1)).toBeNull();
    expect(deadlineOutcome(d, null, 10_000 + G)).toEqual({
      kind: "end",
      result: "r",
      reason: "abandon",
    });
    // r left after b's deadline (the alarm came late): still b's loss
    markAway(d, "r", 10_000 + G + 2000);
    expect(deadlineOutcome(d, null, 10_000 + G + 3000)).toEqual({
      kind: "end",
      result: "r",
      reason: "abandon",
    });
    // r left before b's deadline: both away → wait for one of them
    d.awayDeadline.r = 60_000 + G;
    expect(deadlineOutcome(d, null, 10_000 + G + 1000)).toBeNull();
    // …a flag waits too while both are away
    expect(deadlineOutcome(d, "r", 10_000 + G + 1000)).toBeNull();
    // r's 3 minutes too: void
    expect(deadlineOutcome(d, null, 60_000 + G)).toEqual({
      kind: "end",
      result: "draw",
      reason: "both_left",
    });
    // r comes back before its deadline: b (gone first) loses
    d.awayDeadline.r = null;
    expect(deadlineOutcome(d, null, 50_000 + G)).toEqual({
      kind: "end",
      result: "r",
      reason: "abandon",
    });
    d.status = "ended";
    expect(deadlineOutcome(d, "r", 10 * G)).toBeNull();
  });

  it("B5 长考上限: untimed only, the side to move, 10 minutes after its turn began", () => {
    const d = room();
    d.settings = { ...d.settings, timeControl: null };
    d.seats = { r: who("host"), b: who("guest") };
    startGame(d, 1000);
    expect(d.turnSince).toBe(1000);
    expect(stallFrom(d)).toBe(1000 + STALL_END_AFTER_MS);
    const at = 1000 + STALL_END_AFTER_MS;
    // red to move: black may end it; red may not
    expect(endableBy(d, "b", "r", at - 1)).toBeNull();
    expect(endableBy(d, "b", "r", at)).toEqual({
      loser: "r",
      reason: "stalled",
    });
    expect(endableBy(d, "r", "r", at)).toBeNull();
    // the slow one left: the leaving rules apply (abandon, after 1.5 min away)
    markAway(d, "r", at);
    expect(endableBy(d, "b", "r", at)).toBeNull();
    d.awayDeadline.r = null;
    // older rooms without turnSince: from the start of the game
    delete d.turnSince;
    expect(stallFrom(d)).toBe(1000 + STALL_END_AFTER_MS);
    // timed games: the clock decides
    d.settings = {
      ...d.settings,
      timeControl: { initialMs: 60_000, incrementMs: 0 },
    };
    expect(stallFrom(d)).toBeNull();
    expect(endableBy(d, "b", "r", at + 1e9)).toBeNull();
  });

  it("idle rule: an untimed game nobody moves in for a day is void, first", () => {
    const d = room({ timeControl: null });
    d.seats = { r: who("host"), b: who("guest") };
    startGame(d, 1000);
    const at = 1000 + IDLE_VOID_AFTER_MS;
    expect(idleVoidAt(d)).toBe(at);
    expect(deadlineOutcome(d, null, at - 1)).toBeNull();
    expect(deadlineOutcome(d, null, at)).toEqual({ kind: "idle" });
    // the alarm comes back then (50 ms after, like the other deadlines)
    expect(nextAlarmAt(d, "r", null, 1000)).toBe(at + 50);
    // a move restarts the day
    d.turnSince = at - 60_000;
    expect(idleVoidAt(d)).toBe(at - 60_000 + IDLE_VOID_AFTER_MS);
    expect(deadlineOutcome(d, null, at)).toBeNull();
    // older rooms without turnSince: from the start
    delete d.turnSince;
    expect(idleVoidAt(d)).toBe(at);
  });

  it("idle rule: not in timed games, nor when not playing", () => {
    const timed = room();
    timed.seats = { r: who("host"), b: who("guest") };
    startGame(timed, 1000);
    expect(idleVoidAt(timed)).toBeNull();
    expect(
      deadlineOutcome(timed, null, 1000 + 10 * IDLE_VOID_AFTER_MS)
    ).toBeNull();
    const d = room({ timeControl: null });
    expect(idleVoidAt(d)).toBeNull(); // waiting
    d.seats = { r: who("host"), b: who("guest") };
    startGame(d, 1000);
    d.status = "ended";
    expect(idleVoidAt(d)).toBeNull();
    expect(deadlineOutcome(d, null, 1000 + 10 * IDLE_VOID_AFTER_MS)).toBeNull();
  });
});

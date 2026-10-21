import { describe, expect, it } from "vite-plus/test";
import { avatarFromSeed, normalizeRoomSettings } from "@papergenerals/game";
import {
  awayInfo,
  directoryEntry,
  endableBy,
  markAway,
  flaggedSide,
  freshRoom,
  nextAlarmAt,
  ROOM_TTL_MS,
  seatFor,
  sideOf,
  startGame,
  startRematch,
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
    expect(nextAlarmAt(d, "r", null)).toBe(6050);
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
    expect(endableBy(d, "r", 99_999)).toBeNull();
    expect(endableBy(d, "r", 100_000)).toBe("b");
    expect(endableBy(d, "b", 100_000)).toBeNull(); // the one away
    // both away: nobody here to end it
    markAway(d, "r", 50_000);
    expect(endableBy(d, "r", 150_000)).toBeNull();
    d.status = "ended";
    expect(awayInfo(d)).toEqual({});
  });
});

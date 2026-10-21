import {
  AWAY_END_AFTER_MS,
  normalizeRoomSettings,
  RECONNECT_GRACE_MS,
  type RoomState,
} from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import {
  AWAY_NOTE_AFTER_MS,
  awayPhase,
  guardsLeaving,
  leaveOutcome,
  sameRoomPath,
} from "../leave-rules";

const state = (
  status: RoomState["status"],
  side: RoomState["you"]["side"]
): RoomState => ({
  code: "ABCD",
  settings: normalizeRoomSettings({
    timeControl: null,
    allowCustomPieces: true,
    hostSide: "r",
    listed: true,
  }),
  status,
  players: { r: null, b: null },
  spectators: 0,
  moves: [],
  clocks: null,
  result: null,
  reason: null,
  designs: { r: null, b: null },
  drawOffer: null,
  rematch: { r: false, b: false },
  round: 1,
  you: { side, id: "k" },
  serverTime: 0,
});

describe("leaving a game (G1)", () => {
  it("asks only seated players of a game in progress", () => {
    expect(guardsLeaving(state("playing", "r"))).toBe(true);
    expect(guardsLeaving(state("playing", null))).toBe(false); // spectator
    expect(guardsLeaving(state("waiting", "r"))).toBe(false);
    expect(guardsLeaving(state("ended", "b"))).toBe(false);
    expect(guardsLeaving(null)).toBe(false);
  });

  it("the same room in another language is not leaving", () => {
    expect(sameRoomPath("/r/ABCD", "/zh/r/ABCD")).toBe(true);
    expect(sameRoomPath("/zh/r/ABCD/", "/r/ABCD")).toBe(true);
    expect(sameRoomPath("/r/ABCD", "/")).toBe(false);
    expect(sameRoomPath("/r/ABCD", "/zh")).toBe(false);
    expect(sameRoomPath("/r/ABCD", "/r/ABCE")).toBe(false);
    expect(sameRoomPath("/zhx/r/ABCD", "/r/ABCD")).toBe(false);
  });

  it("the three answers", () => {
    expect(leaveOutcome("stay", true)).toBe("stay");
    expect(leaveOutcome(null, true)).toBe("stay"); // Esc / outside
    expect(leaveOutcome("away", true)).toBe("go");
    expect(leaveOutcome("resign", true)).toBe("resign");
    // the game ended while the question was open: nothing to resign
    expect(leaveOutcome("resign", false)).toBe("go");
    expect(leaveOutcome("stay", false)).toBe("stay");
  });

  it("the opponent's note: after 5 s, 「结束对局」 from 1.5 minutes", () => {
    const since = 100_000;
    const away = {
      since,
      until: since + RECONNECT_GRACE_MS,
      endFrom: since + AWAY_END_AFTER_MS,
    };
    expect(awayPhase(away, since)).toBe("hidden");
    expect(awayPhase(away, since + AWAY_NOTE_AFTER_MS - 1)).toBe("hidden");
    expect(awayPhase(away, since + AWAY_NOTE_AFTER_MS)).toBe("wait");
    expect(awayPhase(away, since + AWAY_END_AFTER_MS - 1)).toBe("wait");
    expect(awayPhase(away, since + AWAY_END_AFTER_MS)).toBe("endable");
  });
});

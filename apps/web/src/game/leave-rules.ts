/**
 * Leaving a game and the away countdown, on the page side (G1,
 * docs/方案-离开与结束对局.md): plain functions the room page and its
 * hooks use (tested in __tests__/leave-rules.test.ts).
 */
import type { AwayInfo, RoomState } from "@papergenerals/game";

/** Ask before leaving: seated in a game in progress (not spectators, not after it). */
export const guardsLeaving = (state: RoomState | null) =>
  state?.status === "playing" && !!state.you.side;

/** Same page apart from the language prefix / trailing slash: not leaving. */
export function sameRoomPath(a: string, b: string) {
  const strip = (p: string) =>
    p.replace(/^\/(zh|en)(?=\/|$)/, "").replace(/\/+$/, "") || "/";
  return strip(a) === strip(b);
}

export type LeaveChoice = "stay" | "away" | "resign";

/**
 * What to do with the answer to 「这盘还没下完」 (null: cancelled). `active`:
 * still seated in the live game once answered (it may have ended meanwhile).
 */
export function leaveOutcome(
  choice: LeaveChoice | null,
  active: boolean
): "stay" | "go" | "resign" {
  if (choice === null || choice === "stay") return "stay";
  if (choice === "resign" && active) return "resign";
  return "go";
}

/**
 * A reload takes a second or two: the note about an opponent who left
 * waits this long (their card says 「离开了」 at once).
 */
export const AWAY_NOTE_AFTER_MS = 5_000;

/** The opponent's away note at server time `now`: hidden, waiting, or endable. */
export function awayPhase(
  away: AwayInfo,
  now: number
): "hidden" | "wait" | "endable" {
  if (now - away.since < AWAY_NOTE_AFTER_MS) return "hidden";
  return now >= away.endFrom ? "endable" : "wait";
}

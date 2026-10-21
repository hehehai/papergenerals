/**
 * 「你还有一局在下」 and the unseen result (G1, docs/方案-离开与结束对局.md
 * §3.C–D): a person's PlayerRooms record, and — when a game is on — its
 * room's view of it (names, countdowns; no ids). Talks to the two Durable
 * Objects through the small interfaces below (tested with fakes).
 */
import type { CurrentGame, FinishedGame, MyGames } from "@papergenerals/game";

export interface MyGameRooms {
  /** PlayerRooms `current(id)` of the person (null: no binding). */
  current(): Promise<{ playing: string | null; last: FinishedGame | null }>;
  /** PlayerRooms `finish(code, null)`: the room says the game is not on. */
  clear(code: string): Promise<void>;
  /** GameRoom `gameFor(id)` of a room. */
  gameFor(code: string): Promise<CurrentGame | null>;
}

/**
 * My game in progress and a result to tell. A recorded game its room no
 * longer has (ended, broken) is cleared on the way. Errors: nothing to say
 * (the home page just shows 「开个房间」).
 */
export async function myGames(rooms: MyGameRooms): Promise<MyGames> {
  try {
    const { playing, last } = await rooms.current();
    if (!playing) return { playing: null, last };
    const game = await rooms.gameFor(playing).catch(() => undefined);
    if (game === null) {
      await rooms.clear(playing);
      return { playing: null, last };
    }
    // (Room unreachable: no details to show; the record still blocks.)
    return { playing: game ?? null, last };
  } catch (error) {
    console.warn("[my-game] failed", error);
    return { playing: null, last: null };
  }
}

/**
 * `createRoom` (「一次只下一盘」): the room of my game in progress, or null.
 * PlayerRooms has already checked an old entry with its room (兜底过期);
 * fails open — an error never stops anyone from creating a room.
 */
export async function gameInProgress(
  current: () => Promise<{ playing: string | null }>
): Promise<string | null> {
  try {
    return (await current()).playing;
  } catch (error) {
    console.warn("[my-game] current failed, allowing", error);
    return null;
  }
}

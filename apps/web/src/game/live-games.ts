/**
 * 「正在对局」 on the home page (观战 W3): asking the server for the games
 * being played (`GET /api/live-games`, game-server/live-list.ts). The
 * answer is the same for everyone and cached 15 s at the edge, so asking
 * more often than that gains nothing.
 */
import type {
  LiveGame,
  LiveGamesFilter,
  LiveGamesResponse,
} from "@papergenerals/game";

/** While the list is open and the page visible: ask again this often. */
export const LIVE_POLL_MS = 25_000;
/** The count on the closed tab is good for this long. */
export const LIVE_COUNT_STALE_MS = 60_000;

/** `/#live-games` opens the 「正在对局」 tab (links from a full room). */
export const LIVE_GAMES_HASH = "live-games";

export const liveGamesKey = (filter: LiveGamesFilter) =>
  ["live-games", filter] as const;

export async function fetchLiveGames(
  filter: LiveGamesFilter,
  signal?: AbortSignal
): Promise<LiveGame[]> {
  const q = filter === "all" ? "" : `?variant=${filter}`;
  const res = await fetch(`/api/live-games${q}`, {
    signal,
    credentials: "omit",
  });
  if (!res.ok) throw new Error(`live games: ${res.status}`);
  const body = (await res.json()) as LiveGamesResponse;
  return Array.isArray(body.games) ? body.games : [];
}

/** 「第 N 回合」: the move being played now (1 at the start). */
export const moveNumber = (ply: number) => Math.floor(ply / 2) + 1;

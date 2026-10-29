/**
 * `GET /api/live-games?variant=all|chess|xiangqi` — the 「正在对局」 list on
 * the home page (观战 W3, docs/方案-观战.md §12).
 *
 * - Everyone gets the same answer: no session, no cookies, no ids (names
 *   and avatar configs only), so one copy per filter is cached at the edge
 *   (Cache API, per Cloudflare location) for LIVE_CACHE_SECONDS; the D1
 *   query runs at most once per 15 s per location and filter. The cache
 *   key is the filter only — the answer has no words, so both languages
 *   share it — and the page's own query string never reaches it.
 * - RL_LIVE_IP: 60 requests a minute per IP (the page asks every ~25 s).
 * - Rows not written for LIVE_STALE_MS are left out (a room that died
 *   without removing its row).
 * - A game being played that never got its first move, started
 *   LIVE_ACTIVE_WINDOW_MS ago, is left out (no progress since: the room
 *   removes its row too, live-games.ts `liveRow`).
 */
import { and, createDb, desc, eq, gt, gte, ne, or } from "@papergenerals/db";
import { type LiveGameRow, liveGames } from "@papergenerals/db/schema/rooms";
import {
  isRoomCode,
  type LiveGame,
  type LiveGamesFilter,
  type LiveGamesResponse,
  parseAvatar,
  SPECTATOR_LIMIT,
  VARIANTS,
} from "@papergenerals/game";
import { LIVE_ACTIVE_WINDOW_MS, LIVE_STALE_MS } from "./live-games";
import { allowRate } from "./rate";

export const LIVE_GAMES_PATH = "/api/live-games";
/** How long one answer is shared at the edge. */
export const LIVE_CACHE_SECONDS = 15;
/** At most this many games in the list. */
export const LIVE_LIST_LIMIT = 24;
/** Bump when the answer's shape changes (old cached copies are skipped). */
const CACHE_VERSION = "1";

/** `?variant=` of a request ("all" for anything else). */
export function liveFilterOf(url: URL): LiveGamesFilter {
  const v = url.searchParams.get("variant");
  return (VARIANTS as readonly string[]).includes(v ?? "")
    ? (v as LiveGamesFilter)
    : "all";
}

/** The edge cache key of a filter (same for every language and person). */
export const liveCacheKey = (origin: string, filter: LiveGamesFilter) =>
  `${origin}${LIVE_GAMES_PATH}?variant=${filter}&v=${CACHE_VERSION}`;

/** A D1 row as the list shows it (never an id; avatars re-validated). */
export function toLiveGame(row: LiveGameRow): LiveGame {
  const player = (name: string | null, avatar: string | null) =>
    name === null ? null : { name, avatar: parseAvatar(avatar) };
  return {
    code: row.code,
    variant: row.variant,
    status: row.status,
    players: {
      r: player(row.redName, row.redAvatar),
      b: player(row.blackName, row.blackAvatar),
    },
    board: row.board,
    last: row.lastMove,
    ply: row.ply,
    turn: row.turn,
    timeControl: row.timeControl,
    spectators: row.spectators,
    full: row.spectators >= SPECTATOR_LIMIT,
    vacant: row.vacant,
    startedAt: row.startedAt.getTime(),
  };
}

/** Games on now (fresh rows; games being played first, newest first). */
export async function queryLiveGames(
  db: D1Database,
  filter: LiveGamesFilter,
  now = Date.now()
): Promise<LiveGame[]> {
  const fresh = gt(liveGames.updatedAt, new Date(now - LIVE_STALE_MS));
  // Kept: not a game still at its first move that started long ago. (Moves
  // are not in D1: a game with moves is left to its room, see above.)
  const started = new Date(now - LIVE_ACTIVE_WINDOW_MS);
  const rows = await createDb(db)
    .select()
    .from(liveGames)
    .where(
      and(
        fresh,
        or(
          ne(liveGames.status, "playing"),
          ne(liveGames.ply, 0),
          gte(liveGames.startedAt, started)
        ),
        filter === "all" ? undefined : eq(liveGames.variant, filter)
      )
    )
    // "playing" before "ended" (free seats), then the newest games.
    .orderBy(desc(liveGames.status), desc(liveGames.startedAt))
    .limit(LIVE_LIST_LIMIT);
  return rows.filter((r) => isRoomCode(r.code)).map(toLiveGame);
}

/** The parts of the runtime the handler uses (tests pass fakes). */
export interface LiveListDeps {
  cache: Pick<Cache, "match" | "put"> | null;
  query: (filter: LiveGamesFilter, now: number) => Promise<LiveGame[]>;
  allow: (ip: string) => Promise<boolean>;
  waitUntil: (p: Promise<unknown>) => void;
}

const json = (body: unknown, status: number, cacheControl: string) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": cacheControl,
    },
  });

/** The edge cache of this worker, null where there is none (tests, Node). */
function edgeCache(): Cache | null {
  const c = (globalThis as { caches?: { default?: Cache } }).caches;
  return c?.default ?? null;
}

export function liveListDeps(env: Env, ctx?: ExecutionContext): LiveListDeps {
  return {
    cache: edgeCache(),
    query: (filter, now) => queryLiveGames(env.DB, filter, now),
    allow: (ip) => allowRate(env, "RL_LIVE_IP", ip || "?"),
    waitUntil: (p) => (ctx ? ctx.waitUntil(p) : void p),
  };
}

/** Handles `GET /api/live-games`; null for other paths. */
export async function handleLiveGamesRequest(
  request: Request,
  deps: LiveListDeps
): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== LIVE_GAMES_PATH) return null;
  if (request.method !== "GET" && request.method !== "HEAD")
    return new Response("Method not allowed", { status: 405 });
  const ip = request.headers.get("cf-connecting-ip") ?? "";
  if (!(await deps.allow(ip)))
    return new Response(
      JSON.stringify({ error: "刷新太快啦", code: "live_rate_limited" }),
      {
        status: 429,
        headers: {
          "content-type": "application/json; charset=utf-8",
          "cache-control": "no-store",
          "retry-after": "60",
        },
      }
    );
  const filter = liveFilterOf(url);
  const key = liveCacheKey(url.origin, filter);
  // The browser keeps it a little (the page polls every ~25 s anyway).
  const toClient = (body: string, hit: boolean) =>
    new Response(body, {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "cache-control": "public, max-age=5",
        "x-pg-cache": hit ? "hit" : "miss",
      },
    });
  const cached = await deps.cache?.match(key).catch(() => undefined);
  if (cached) return toClient(await cached.text(), true);
  const now = Date.now();
  let games: LiveGame[];
  try {
    games = await deps.query(filter, now);
  } catch (error) {
    console.error("live games list failed", error);
    return json({ error: "暂时打不开", code: "live_failed" }, 503, "no-store");
  }
  const body = JSON.stringify({ games, at: now } satisfies LiveGamesResponse);
  if (deps.cache)
    deps.waitUntil(
      deps.cache
        .put(
          key,
          new Response(body, {
            headers: {
              "content-type": "application/json; charset=utf-8",
              "cache-control": `public, max-age=${LIVE_CACHE_SECONDS}`,
            },
          })
        )
        .catch(() => undefined)
    );
  return toClient(body, false);
}

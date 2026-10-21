/**
 * 可疑对局 (/panel/fair-play, G1 phase 3, docs/方案-离开与结束对局.md §3.E):
 * for a person to look at — nothing is blocked or banned automatically.
 *
 * - Pairs of accounts that played a lot together in the last N days, with
 *   how many of those games were short, on one network or one browser, or
 *   did not count.
 * - Accounts with games on the same network / browser as their opponent.
 *
 * Only what `games` keeps: the yes / no about networks and browsers, never
 * an address.
 */
import { type DbType, inArray, sql } from "@papergenerals/db";
import { user } from "@papergenerals/db/schema/auth";

export const FAIR_PLAY_DAYS = 7;
/** A pair is listed from this many games together (or any same network / browser). */
export const PAIR_LIST_FROM = 4;
const LIMIT = 50;

export interface SuspiciousPair {
  a: { id: string; name: string };
  b: { id: string; name: string };
  games: number;
  short: number;
  sameNetwork: number;
  sameDevice: number;
  uncounted: number;
  lastAt: number;
}

export interface SuspiciousAccount {
  user: { id: string; name: string };
  games: number;
  sameNetwork: number;
  sameDevice: number;
  /** Games this account won that did not count. */
  uncountedWins: number;
}

export async function fairPlayReport(
  db: DbType,
  {
    days = FAIR_PLAY_DAYS,
    now = Date.now(),
  }: { days?: number; now?: number } = {}
) {
  const since = now - days * 24 * 60 * 60_000;
  const pairs = await db.all<{
    a: string;
    b: string;
    games: number;
    short: number;
    net: number;
    dev: number;
    uncounted: number;
    last: number;
  }>(sql`
    select
      case when red_user_id < black_user_id then red_user_id else black_user_id end as a,
      case when red_user_id < black_user_id then black_user_id else red_user_id end as b,
      count(*) as games,
      sum(case when ply_count <= 18 then 1 else 0 end) as short,
      sum(same_network) as net,
      sum(same_device) as dev,
      sum(case when uncounted_reason is not null then 1 else 0 end) as uncounted,
      max(ended_at) as last
    from games
    where red_user_id is not null and black_user_id is not null and ended_at >= ${since}
    group by a, b
    having count(*) >= ${PAIR_LIST_FROM} or sum(same_network) > 0 or sum(same_device) > 0
    order by (sum(same_network) + sum(same_device)) desc, uncounted desc, games desc
    limit ${LIMIT}`);
  const accounts = await db.all<{
    uid: string;
    games: number;
    net: number;
    dev: number;
    wins: number;
  }>(sql`
    select uid, count(*) as games, sum(net) as net, sum(dev) as dev, sum(won_uncounted) as wins
    from (
      select red_user_id as uid, same_network as net, same_device as dev,
        case when result = 'r' and red_counted = 0 then 1 else 0 end as won_uncounted
      from games where red_user_id is not null and black_user_id is not null and ended_at >= ${since}
      union all
      select black_user_id as uid, same_network as net, same_device as dev,
        case when result = 'b' and black_counted = 0 then 1 else 0 end as won_uncounted
      from games where red_user_id is not null and black_user_id is not null and ended_at >= ${since}
    )
    group by uid
    having sum(net) > 0 or sum(dev) > 0
    order by (sum(net) + sum(dev)) desc, wins desc
    limit ${LIMIT}`);
  const ids = [
    ...new Set([
      ...pairs.flatMap((p) => [p.a, p.b]),
      ...accounts.map((a) => a.uid),
    ]),
  ];
  const names = new Map(
    ids.length
      ? (
          await db
            .select({ id: user.id, name: user.name })
            .from(user)
            .where(inArray(user.id, ids))
        ).map((u) => [u.id, u.name])
      : []
  );
  const who = (id: string) => ({ id, name: names.get(id) ?? "—" });
  const n = (v: unknown) => Number(v ?? 0);
  return {
    days,
    generatedAt: now,
    pairs: pairs.map((p): SuspiciousPair => ({
      a: who(p.a),
      b: who(p.b),
      games: n(p.games),
      short: n(p.short),
      sameNetwork: n(p.net),
      sameDevice: n(p.dev),
      uncounted: n(p.uncounted),
      lastAt: n(p.last),
    })),
    accounts: accounts.map((a): SuspiciousAccount => ({
      user: who(a.uid),
      games: n(a.games),
      sameNetwork: n(a.net),
      sameDevice: n(a.dev),
      uncountedWins: n(a.wins),
    })),
  };
}

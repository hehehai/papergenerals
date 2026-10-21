/**
 * 战绩 (`game.me`): wins / losses / draws of the games that count for the
 * player (防刷胜率, G1 phase 3, docs/方案-离开与结束对局.md §3.E), every game
 * in `games`, games against guests apart, and the last ten with whether
 * they count for me and why not. Tested on real SQL (my-record.test.ts).
 */
import {
  and,
  type DbType,
  desc,
  eq,
  or,
  type SQL,
  sql,
} from "@papergenerals/db";
import { games } from "@papergenerals/db/schema/game";
import { type Variant, variantOf } from "@papergenerals/game";

export async function myRecord(db: DbType, userId: string, variant?: Variant) {
  const mineAnyVariant = or(
    eq(games.redUserId, userId),
    eq(games.blackUserId, userId)
  );
  const mine = variant
    ? and(mineAnyVariant, eq(games.variant, variant))
    : mineAnyVariant;
  const iAmRed = sql`${games.redUserId} = ${userId}`;
  const counted = sql`(case when ${iAmRed} then ${games.redCounted} else ${games.blackCounted} end) = 1`;
  const won = sql`((${iAmRed} and ${games.result} = 'r') or (not (${iAmRed}) and ${games.result} = 'b'))`;
  const drawn = sql`${games.result} = 'draw'`;
  const vsGuest = sql`${games.uncountedReason} = 'guest'`;
  const sum = (cond: SQL) =>
    sql<number>`coalesce(sum(case when ${cond} then 1 else 0 end), 0)`;
  const row = await db
    .select({
      games: sql<number>`count(*)`,
      wins: sum(sql`${counted} and ${won}`),
      draws: sum(sql`${counted} and ${drawn}`),
      counted: sum(counted),
      guestGames: sum(vsGuest),
      guestWins: sum(sql`${vsGuest} and ${won}`),
      guestDraws: sum(sql`${vsGuest} and ${drawn}`),
    })
    .from(games)
    .where(mine)
    .get();
  const n = (v: unknown) => Number(v ?? 0);
  const total = n(row?.games);
  const countedGames = n(row?.counted);
  const wins = n(row?.wins);
  const draws = n(row?.draws);
  const guestGames = n(row?.guestGames);
  const guestWins = n(row?.guestWins);
  const guestDraws = n(row?.guestDraws);
  const recent = await db
    .select()
    .from(games)
    .where(mine)
    .orderBy(desc(games.endedAt))
    .limit(10);
  return {
    /** Every game (counted or not). */
    games: total,
    /** Of the games that count for me. */
    wins,
    losses: countedGames - wins - draws,
    draws,
    /** Wins / counted games (null: none counted yet). */
    winRate: countedGames ? wins / countedGames : null,
    /** Games that don't count for me (guests apart). */
    uncounted: total - countedGames - guestGames,
    /** Against guests: listed apart, never in the win rate. */
    guest: {
      games: guestGames,
      wins: guestWins,
      draws: guestDraws,
      losses: guestGames - guestWins - guestDraws,
    },
    recent: recent.map((g) => {
      const side = g.redUserId === userId ? ("r" as const) : ("b" as const);
      const countsForMe = side === "r" ? g.redCounted : g.blackCounted;
      return {
        id: g.id,
        variant: variantOf(g),
        side,
        opponent: side === "r" ? g.blackName : g.redName,
        result: g.result,
        reason: g.reason,
        plyCount: g.plyCount,
        endedAt: g.endedAt,
        counted: countsForMe,
        /** Why it doesn't count for me (null: it does). */
        uncountedReason: countsForMe ? null : g.uncountedReason,
      };
    }),
  };
}

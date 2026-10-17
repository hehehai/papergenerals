import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { DoodleCard } from "@/components/doodle";
import { orpc } from "@/lib/orpc";

const MEDALS = ["🥇", "🥈", "🥉"];

export function LeaderboardView() {
  const { data, isLoading } = useQuery(
    orpc.app.game.leaderboard.queryOptions({ input: { limit: 50 } })
  );
  return (
    <div className="pg-surface min-h-[calc(100dvh-4rem)] px-4 py-8 md:px-8">
      <div className="mx-auto max-w-2xl">
        <h1 className="pg-brush text-5xl">天梯排行榜</h1>
        <p className="pg-hand mt-1 text-xl text-[var(--pg-muted)]">
          只统计积分赛。白纸 → 铅笔 → 墨客 → 书生 → 丹青 → 谈兵宗师
        </p>
        <DoodleCard className="mt-6 p-4" tone="white">
          {isLoading && <p className="pg-hand text-2xl">翻本子中…</p>}
          {data && data.length === 0 && (
            <p className="pg-hand text-2xl">
              还没有人上榜，
              <Link to="/" className="underline">
                开一局积分赛
              </Link>
              当第一个吧！
            </p>
          )}
          <ol className="pg-hand divide-y divide-dashed divide-black/20 text-2xl">
            {data?.map((row) => (
              <li key={row.userId} className="flex items-center gap-3 py-2">
                <span className="w-10 text-center">
                  {MEDALS[row.place - 1] ?? row.place}
                </span>
                <span className="flex-1 truncate">
                  {row.name}
                  <span className="ml-2 text-lg text-[var(--pg-muted)]">
                    {row.rank}
                  </span>
                </span>
                <span className="text-lg text-[var(--pg-muted)]">
                  {row.wins}/{row.games} 胜
                </span>
                <span className="pg-cute w-16 text-right text-[var(--pg-red)]">
                  {Math.round(row.rating)}
                </span>
              </li>
            ))}
          </ol>
        </DoodleCard>
      </div>
    </div>
  );
}

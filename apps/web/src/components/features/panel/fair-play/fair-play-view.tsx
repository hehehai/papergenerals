/**
 * 可疑对局 (/panel/fair-play, G1 phase 3, docs/方案-离开与结束对局.md §3.E):
 * pairs of accounts that play a lot together and games on one network /
 * browser. Read only — for a person to look at, nobody is banned here.
 */
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { client } from "@/lib/orpc";

const DAYS = [1, 7, 30] as const;
const day = (ms: number) =>
  new Date(ms).toISOString().slice(0, 16).replace("T", " ");

export function FairPlayView() {
  const [days, setDays] = useState<number>(7);
  const report = useQuery({
    queryKey: ["panel", "fairPlay", days],
    queryFn: () => client.panel.fairPlay.report({ days }),
  });
  const r = report.data;
  return (
    <div className="space-y-6 p-6" data-testid="fair-play-report">
      <Card>
        <CardHeader>
          <CardTitle>可疑对局（只读，不会自动封号）</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-muted-foreground text-sm">
          <p>
            规则见 docs/方案-离开与结束对局.md
            §3.E：对手离开、对局太短（双方各不到 10
            步）、同一网络或同一浏览器、和同一对手 24 小时内第 4
            盘起，赢家这盘不计胜；输家照常记负。这里只列出来方便人工查看。同一网络只存「是
            / 否」，不存 IP。
          </p>
          <div className="flex items-center gap-2">
            {DAYS.map((d) => (
              <Button
                key={d}
                onClick={() => setDays(d)}
                size="sm"
                variant={d === days ? "default" : "outline"}
              >
                最近 {d} 天
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>同一对账号（4 盘以上，或同一网络 / 浏览器）</CardTitle>
        </CardHeader>
        <CardContent>
          {!r ? (
            <p className="text-muted-foreground text-sm">读取中…</p>
          ) : r.pairs.length === 0 ? (
            <p
              className="text-muted-foreground text-sm"
              data-testid="fair-play-no-pairs"
            >
              没有。
            </p>
          ) : (
            <table className="w-full text-sm" data-testid="fair-play-pairs">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-1">账号</th>
                  <th>盘数</th>
                  <th>太短</th>
                  <th>同网络</th>
                  <th>同浏览器</th>
                  <th>不计胜</th>
                  <th>最近一盘</th>
                </tr>
              </thead>
              <tbody>
                {r.pairs.map((p) => (
                  <tr className="border-t" key={`${p.a.id}|${p.b.id}`}>
                    <td className="py-1.5">
                      {p.a.name}{" "}
                      <span className="text-muted-foreground">×</span>{" "}
                      {p.b.name}
                      <div className="font-mono text-muted-foreground text-xs">
                        {p.a.id} · {p.b.id}
                      </div>
                    </td>
                    <td>{p.games}</td>
                    <td>{p.short}</td>
                    <td className={p.sameNetwork ? "text-destructive" : ""}>
                      {p.sameNetwork}
                    </td>
                    <td className={p.sameDevice ? "text-destructive" : ""}>
                      {p.sameDevice}
                    </td>
                    <td>{p.uncounted}</td>
                    <td className="text-muted-foreground">{day(p.lastAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>和对手同一网络 / 浏览器的账号</CardTitle>
        </CardHeader>
        <CardContent>
          {!r ? (
            <p className="text-muted-foreground text-sm">读取中…</p>
          ) : r.accounts.length === 0 ? (
            <p className="text-muted-foreground text-sm">没有。</p>
          ) : (
            <table className="w-full text-sm" data-testid="fair-play-accounts">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-1">账号</th>
                  <th>盘数</th>
                  <th>同网络</th>
                  <th>同浏览器</th>
                  <th>不计的胜场</th>
                </tr>
              </thead>
              <tbody>
                {r.accounts.map((a) => (
                  <tr className="border-t" key={a.user.id}>
                    <td className="py-1.5">
                      {a.user.name}
                      <div className="font-mono text-muted-foreground text-xs">
                        {a.user.id}
                      </div>
                    </td>
                    <td>{a.games}</td>
                    <td>{a.sameNetwork}</td>
                    <td>{a.sameDevice}</td>
                    <td>{a.uncountedWins}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * 存储报告 (/panel/storage): which user files in R2 nobody uses any more
 * (plan A: not named by an account, not used for 180 days). Read only: the
 * page makes a report, it deletes nothing (packages/api orphan-report.ts).
 */
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { client } from "@/lib/orpc";

type Report = Awaited<ReturnType<typeof client.panel.storage.orphans>>;
type Group = keyof Report["totals"];

const GROUPS: { id: Group; label: string; hint: string }[] = [
  {
    id: "referenced",
    label: "在用",
    hint: "账号套装 / 反馈 / 头像引用，永远保留",
  },
  {
    id: "guest_only",
    label: "只有游客",
    hint: "游客上传、没有账号引用（可能还在游客浏览器里）",
  },
  {
    id: "unreferenced",
    label: "账号不再引用",
    hint: "账号上传过，现在没有套装引用",
  },
  { id: "unknown", label: "无记录", hint: "上传日志之前的文件" },
];

const size = (bytes: number) =>
  bytes < 1024 * 1024
    ? `${(bytes / 1024).toFixed(1)} KB`
    : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
const day = (ms: number | null) =>
  ms ? new Date(ms).toISOString().slice(0, 10) : "—";

export function OrphanReportView() {
  const [days, setDays] = useState(180);
  const run = useMutation({
    mutationFn: (olderThanDays: number) =>
      client.panel.storage.orphans({ olderThanDays }),
    onError: (error: Error) => toast.error(error.message || "生成报告失败"),
  });
  const r = run.data;

  const download = () => {
    if (!r) return;
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(r, null, 2)], { type: "application/json" })
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `orphan-report-${day(r.generatedAt)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 p-6" data-testid="orphan-report">
      <Card>
        <CardHeader>
          <CardTitle>孤儿文件报告（只读，不删除任何文件）</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-muted-foreground text-sm">
          <p>
            规则（方案
            A）：被账号套装、反馈或头像引用的文件永远保留；其余文件最后一次使用（再次上传会续期）早于
            N 天的列为可清理候选。房间里使用的游客图片还不会续期（方案 A
            第二步，见 docs/评估-成本.md）。
          </p>
          <div className="flex items-center gap-2">
            <span>超过</span>
            <Input
              className="w-24"
              data-testid="orphan-days"
              min={0}
              onChange={(e) => setDays(Number(e.target.value) || 0)}
              type="number"
              value={days}
            />
            <span>天未使用</span>
            <Button
              data-testid="orphan-run"
              disabled={run.isPending}
              onClick={() => run.mutate(days)}
            >
              {run.isPending ? "正在生成…" : "生成报告"}
            </Button>
            {r && (
              <Button onClick={download} variant="outline">
                下载 JSON
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {r && (
        <>
          <Card data-testid="orphan-summary">
            <CardHeader>
              <CardTitle>
                共 {r.scanned} 个文件
                {r.truncated ? "（达到上限，未扫完）" : ""} · 候选{" "}
                {r.candidates.files} 个 / {size(r.candidates.bytes)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <table className="w-full text-sm">
                <thead className="text-left text-muted-foreground">
                  <tr>
                    <th className="py-1">分组</th>
                    <th>文件</th>
                    <th>大小</th>
                    <th>其中候选</th>
                  </tr>
                </thead>
                <tbody>
                  {GROUPS.map((g) => (
                    <tr className="border-t" key={g.id} title={g.hint}>
                      <td className="py-1">{g.label}</td>
                      <td>{r.totals[g.id].files}</td>
                      <td>{size(r.totals[g.id].bytes)}</td>
                      <td>
                        {r.candidates.byGroup[g.id].files} /{" "}
                        {size(r.candidates.byGroup[g.id].bytes)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {r.setsTruncated && (
                <p className="mt-2 text-destructive text-sm">
                  账号套装太多，只读了一部分：「在用」可能偏少，不要据此删除。
                </p>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>最久没用的候选（最多 500 个）</CardTitle>
            </CardHeader>
            <CardContent>
              <table className="w-full text-xs">
                <thead className="text-left text-muted-foreground">
                  <tr>
                    <th className="py-1">文件</th>
                    <th>分组</th>
                    <th>大小</th>
                    <th>上传</th>
                    <th>最后使用</th>
                  </tr>
                </thead>
                <tbody>
                  {r.listed.map((o) => (
                    <tr className="border-t" key={o.key}>
                      <td className="max-w-[28rem] truncate py-1 font-mono">
                        {o.key}
                      </td>
                      <td>{GROUPS.find((g) => g.id === o.group)?.label}</td>
                      <td>{size(o.size)}</td>
                      <td>{day(o.uploaded)}</td>
                      <td>{day(o.lastSeenAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

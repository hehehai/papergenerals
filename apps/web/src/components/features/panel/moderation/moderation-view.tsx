/**
 * 敏感词 (/panel/moderation, docs/内容安全.md §5): the built-in lists'
 * sizes (and the words, folded away), the moderators' block / allow words
 * (D1), and a box to test a text. Changes reach every Worker within a
 * minute (each one re-reads the words at most once a minute).
 */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { confirmDialog } from "@/components/shared/confirm-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { client, orpc } from "@/lib/orpc";
import { cn } from "@/lib/utils";

type Overview = Awaited<ReturnType<typeof client.panel.moderation.overview>>;
type Category = keyof Overview["counts"]["en"] | "custom";
type TestResult = Awaited<ReturnType<typeof client.panel.moderation.test>>;

const CATEGORY_LABEL: Record<Category, string> = {
  profanity: "脏话",
  insult: "侮辱 / 歧视",
  sexual: "色情",
  harm: "毒品 / 自残",
  spam: "引流（整条拒绝）",
  custom: "其他（打码）",
};
const BLOCK_CATEGORIES: Category[] = [
  "custom",
  "profanity",
  "insult",
  "sexual",
  "harm",
  "spam",
];
const CONTACT_LABEL = {
  url: "网址",
  email: "邮箱",
  phone: "电话 / 长号码",
  contact: "联系方式 / 引流",
} as const;

const day = (ms: number) =>
  new Date(ms).toLocaleString("zh-CN", { hour12: false });

export function ModerationView() {
  const queryClient = useQueryClient();
  const overview = useQuery(orpc.panel.moderation.overview.queryOptions());
  const invalidate = () =>
    queryClient.invalidateQueries({
      queryKey: orpc.panel.moderation.overview.key(),
    });
  const data = overview.data;

  return (
    <div className="space-y-6 p-6" data-testid="moderation-panel">
      <Card>
        <CardHeader>
          <CardTitle>怎么用</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1 text-muted-foreground text-sm">
          <p>
            聊天里命中的词显示成涂黑（***），网址、联系方式、引流整条不发；昵称、个人简介、AI
            润色的提示命中就拒绝。服务端为准。
          </p>
          <p>
            英文按整词匹配：<code>word</code> 也匹配 s / es / ed / ing / er /
            ers；<code>word*</code> 开头是、<code>*word</code> 结尾是、
            <code>*word*</code>{" "}
            包含；空格分开的是连着的几个词。中文在任何位置匹配（跳过中间的空格和符号）。
          </p>
          <p>
            误伤了：加到「白名单」（比如加「牛逼」就不再打码它；英文白名单是整词，例如
            Scunthorpe；网址形式如 lichess.org 表示这个网站可以发）。
          </p>
          <p>
            改动在 {data?.ttlSeconds ?? 60} 秒内对所有房间和接口生效（每个
            Worker 最多每分钟读一次词表）。
          </p>
        </CardContent>
      </Card>

      <TestCard />

      {data && <BuiltinCard data={data} />}
      {data && <CustomCard onChange={invalidate} rows={data.custom} />}
      {overview.isError && (
        <p className="text-destructive text-sm">
          读取失败：{overview.error.message}
        </p>
      )}
    </div>
  );
}

function TestCard() {
  const [text, setText] = useState("");
  const run = useMutation({
    mutationFn: (t: string) => client.panel.moderation.test({ text: t }),
    onError: (error: Error) => toast.error(error.message || "测试失败"),
  });
  const r: TestResult | undefined = run.data;
  return (
    <Card data-testid="moderation-test">
      <CardHeader>
        <CardTitle>在线测试</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Textarea
          data-testid="moderation-test-input"
          maxLength={500}
          onChange={(e) => setText(e.target.value)}
          placeholder="输入一段文字，看看会被怎么处理（包括刚加的自定义词）"
          rows={3}
          value={text}
        />
        <Button
          data-testid="moderation-test-run"
          disabled={!text.trim() || run.isPending}
          onClick={() => run.mutate(text)}
        >
          {run.isPending ? "测试中…" : "测试"}
        </Button>
        {r && (
          <div
            className="space-y-2 text-sm"
            data-testid="moderation-test-result"
          >
            <p>
              结果：
              {r.refuse ? (
                <Badge variant="destructive">整条拒绝</Badge>
              ) : r.hits.length ? (
                <Badge variant="secondary">打码后发出</Badge>
              ) : (
                <Badge variant="outline">没问题</Badge>
              )}
            </p>
            {!r.refuse && (
              <p>
                显示为：
                <code data-testid="moderation-test-masked">{r.masked}</code>
              </p>
            )}
            {r.contact && (
              <p>
                {CONTACT_LABEL[r.contact.kind]}：<code>{r.contact.text}</code>
              </p>
            )}
            {r.hits.length > 0 && (
              <ul className="list-disc pl-5">
                {r.hits.map((h) => (
                  <li key={`${h.start}-${h.word}`}>
                    「{h.text}」命中 <code>{h.word}</code>（
                    {CATEGORY_LABEL[h.category as Category] ?? h.category}，
                    {h.source === "builtin" ? "内置" : "自定义"}）
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function BuiltinCard({ data }: { data: Overview }) {
  const [open, setOpen] = useState(false);
  const cats = Object.keys(
    data.counts.en
  ) as (keyof Overview["counts"]["en"])[];
  const total = (lang: "en" | "zh") =>
    cats.reduce((n, c) => n + data.counts[lang][c], 0);
  return (
    <Card data-testid="moderation-builtin">
      <CardHeader>
        <CardTitle>
          内置词表：英文 {total("en")} 条 · 中文 {total("zh")} 条 · 白名单{" "}
          {data.counts.allow} 条
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <table className="w-full max-w-xl">
          <thead className="text-left text-muted-foreground">
            <tr>
              <th className="py-1">分类</th>
              <th>英文</th>
              <th>中文</th>
            </tr>
          </thead>
          <tbody>
            {cats.map((c) => (
              <tr className="border-t" key={c}>
                <td className="py-1">{CATEGORY_LABEL[c]}</td>
                <td>{data.counts.en[c]}</td>
                <td>{data.counts.zh[c]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-muted-foreground">
          随代码发布（packages/common/src/moderation/words.ts），自己整理，不含政治类；网址、电话、联系方式按规则识别。
        </p>
        <Button onClick={() => setOpen(!open)} size="sm" variant="outline">
          {open ? "收起词表" : "查看词表"}
        </Button>
        {open && (
          <div className="space-y-2">
            {cats.map((c) => (
              <p key={c}>
                <strong>{CATEGORY_LABEL[c]}：</strong>
                <span className="text-muted-foreground">
                  {[...data.builtin.en[c], ...data.builtin.zh[c]].join("、")}
                </span>
              </p>
            ))}
            <p>
              <strong>白名单：</strong>
              <span className="text-muted-foreground">
                {data.builtin.allow.join("、")}
              </span>
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function CustomCard({
  rows,
  onChange,
}: {
  rows: Overview["custom"];
  onChange: () => void;
}) {
  const [word, setWord] = useState("");
  const [kind, setKind] = useState<"block" | "allow">("block");
  const [category, setCategory] = useState<Category>("custom");
  const [note, setNote] = useState("");
  const add = useMutation({
    mutationFn: () =>
      client.panel.moderation.add({
        word,
        kind,
        category: kind === "block" ? category : "custom",
        note: note || undefined,
      }),
    onSuccess: (row) => {
      toast.success(
        `已添加「${row.word}」到${row.kind === "block" ? "屏蔽词" : "白名单"}，1 分钟内生效`
      );
      setWord("");
      setNote("");
      onChange();
    },
    onError: (error: Error) => toast.error(error.message || "添加失败"),
  });
  const remove = useMutation({
    mutationFn: (r: { word: string; kind: "block" | "allow" }) =>
      client.panel.moderation.remove(r),
    onSuccess: () => {
      toast.success("已删除，1 分钟内生效");
      onChange();
    },
    onError: (error: Error) => toast.error(error.message || "删除失败"),
  });
  const ask = (r: Overview["custom"][number]) =>
    confirmDialog.openWithPayload({
      title: "删除这个词",
      description: (
        <>
          从{r.kind === "block" ? "屏蔽词" : "白名单"}删除「
          <strong>{r.word}</strong>」？
        </>
      ),
      confirmText: "删除",
      variant: "destructive",
      onConfirm: async () => {
        await remove.mutateAsync({ word: r.word, kind: r.kind });
      },
    });

  const list = (k: "block" | "allow") => rows.filter((r) => r.kind === k);
  return (
    <Card data-testid="moderation-custom">
      <CardHeader>
        <CardTitle>自定义词（D1）</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-sm">
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (word.trim()) add.mutate();
          }}
        >
          <div className="flex overflow-hidden rounded-md border">
            {(["block", "allow"] as const).map((k) => (
              <button
                className={cn(
                  "px-3 py-1.5",
                  kind === k ? "bg-primary text-primary-foreground" : ""
                )}
                data-testid={`moderation-kind-${k}`}
                key={k}
                onClick={() => setKind(k)}
                type="button"
              >
                {k === "block" ? "屏蔽词" : "白名单"}
              </button>
            ))}
          </div>
          <Input
            className="w-48"
            data-testid="moderation-word"
            maxLength={40}
            onChange={(e) => setWord(e.target.value)}
            placeholder={kind === "block" ? "要屏蔽的词" : "不该被拦的词"}
            value={word}
          />
          <Input
            className="w-48"
            maxLength={200}
            onChange={(e) => setNote(e.target.value)}
            placeholder="备注（可选）"
            value={note}
          />
          <Button
            data-testid="moderation-add"
            disabled={!word.trim() || add.isPending}
            type="submit"
          >
            添加
          </Button>
        </form>
        {kind === "block" && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-muted-foreground">分类：</span>
            {BLOCK_CATEGORIES.map((c) => (
              <button
                className={cn(
                  "rounded-full border px-2.5 py-0.5 text-xs",
                  category === c && "border-primary bg-primary/10"
                )}
                key={c}
                onClick={() => setCategory(c)}
                type="button"
              >
                {CATEGORY_LABEL[c]}
              </button>
            ))}
          </div>
        )}
        {(["block", "allow"] as const).map((k) => (
          <div className="space-y-1" key={k}>
            <h3 className="font-medium">
              {k === "block" ? "屏蔽词" : "白名单"}（{list(k).length}）
            </h3>
            {list(k).length === 0 ? (
              <p className="text-muted-foreground">还没有</p>
            ) : (
              <table className="w-full" data-testid={`moderation-list-${k}`}>
                <tbody>
                  {list(k).map((r) => (
                    <tr className="border-t" key={`${r.kind}:${r.word}`}>
                      <td className="py-1.5 font-medium">{r.word}</td>
                      <td className="text-muted-foreground">
                        {k === "block"
                          ? (CATEGORY_LABEL[r.category as Category] ??
                            r.category)
                          : ""}
                      </td>
                      <td className="text-muted-foreground">{r.note}</td>
                      <td className="text-muted-foreground">
                        {day(r.createdAt)}
                      </td>
                      <td className="text-right">
                        <Button
                          onClick={() => ask(r)}
                          size="sm"
                          variant="ghost"
                        >
                          删除
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

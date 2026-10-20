import { createFileRoute, notFound } from "@tanstack/react-router";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { type ReactNode, useState } from "react";
import {
  askConfirm,
  Cloud,
  DoodleAvatar,
  DoodleBadge,
  DoodleButton,
  DoodleCard,
  DoodleDivider,
  DoodleFace,
  DoodleInput,
  DoodleLoader,
  DoodleProgress,
  DoodleSegmented,
  DoodleTab,
  DoodleTabs,
  DoodleTabsList,
  DoodleTabsPanel,
  DoodleTextarea,
  DoodleToggle,
  Flower,
  Grass,
  Heart,
  Highlight,
  Mushroom,
  PageLoader,
  PaperPage,
  PaperPlane,
  Pencil,
  Rainbow,
  Scribble,
  Star,
  StarGarland,
  StickyNote,
  Sun,
  Tape,
  Underline,
  Whale,
} from "@/components/doodle";

/** Unlisted style guide for the doodle design system (see components/doodle/README.md). */
export const Route = createFileRoute("/{-$locale}/(app)/dev/doodle")({
  // Internal preview page: only available in development builds.
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound();
  },
  head: () => ({
    meta: [
      { title: "Doodle 组件 · 纸上谈兵" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: StyleGuide,
});

function Section({
  title,
  code,
  children,
}: {
  title: string;
  code?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h2 className="font-hand text-4xl">
        <Underline color="#4357b8">{title}</Underline>
      </h2>
      {code && (
        <pre className="overflow-x-auto font-read text-pencil-muted text-xs leading-relaxed">
          {code}
        </pre>
      )}
      {children}
    </section>
  );
}

const SWATCHES: [string, string][] = [
  ["paper", "bg-paper"],
  ["paper-2", "bg-paper-2"],
  ["ink", "bg-ink"],
  ["pencil", "bg-pencil"],
  ["faint", "bg-faint"],
  ["crayon-red", "bg-crayon-red"],
  ["crayon-blue", "bg-crayon-blue"],
  ["crayon-yellow", "bg-crayon-yellow"],
  ["crayon-green", "bg-crayon-green"],
  ["crayon-pink", "bg-crayon-pink"],
  ["crayon-purple", "bg-crayon-purple"],
];

function StyleGuide() {
  const [mode, setMode] = useState<"ranked" | "friendly">("ranked");
  const [time, setTime] = useState("10+5");
  const [side, setSide] = useState("r");
  const [custom, setCustom] = useState(true);
  const [loading, setLoading] = useState(false);

  return (
    <div className="relative mx-auto max-w-6xl space-y-16 px-4 py-10 md:px-8">
      <StarGarland className="absolute top-0 right-24 hidden w-96 md:block" />
      <Sun animate="spin" className="absolute top-4 right-0 w-20" />

      <header>
        <h1 className="font-brush text-6xl md:text-7xl">
          纸上<span className="text-crayon-red">谈</span>兵 · 手绘组件
        </h1>
        <p className="mt-2 font-hand text-2xl text-pencil">
          import {"{ … }"} from "@/components/doodle" —— 写法见
          components/doodle/README.md
        </p>
      </header>

      <Section
        code={`<h1 className="font-brush">纸上谈兵</h1>  font-hand (Long Cang) · font-cute (ZCOOL KuaiLe, 页面默认) · font-read (长段落)`}
        title="字体与颜色"
      >
        <div className="grid gap-3 md:grid-cols-2">
          <p className="font-brush text-5xl">马山正 · 标题</p>
          <p className="font-hand text-4xl">龙苍 · 手写注释</p>
          <p className="font-cute text-2xl">
            站酷快乐体 · 按钮和界面 1580 → 1598
          </p>
          <p className="font-read text-base">
            Google Sans Flex ·
            长段落阅读：棋盘是铅笔描的格子，棋子是彩色铅笔涂出来的。
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {SWATCHES.map(([name, cls]) => (
            <div className="text-center text-sm" key={name}>
              <div
                className={`${cls} size-14 border-2 border-ink`}
                style={{ borderRadius: "var(--dd-wobble)" }}
              />
              {name}
            </div>
          ))}
        </div>
      </Section>

      <Section
        code={`<DoodleButton tone="red" size="xl" icon={<Pencil />} hint="约 8 秒" block align="start">快速匹配</DoodleButton>
<DoodleButton render={<LocalizedLink to="/workshop" />} tone="green">棋子工坊</DoodleButton>   tones: red|orange blue green yellow purple pink plain ghost · sizes: xs sm md lg xl`}
        title="按钮 DoodleButton"
      >
        <div className="flex max-w-md flex-col gap-5">
          <DoodleButton
            align="start"
            block
            hint="约 8 秒"
            icon={<Pencil className="-rotate-45" color="red" />}
            size="xl"
            tone="red"
          >
            快速匹配
          </DoodleButton>
          <DoodleButton
            align="start"
            block
            hint="邀请好友"
            icon={<PaperPlane />}
            size="xl"
            tone="blue"
          >
            创建房间
          </DoodleButton>
          <DoodleButton
            align="start"
            block
            hint="画你的棋子"
            icon={<Pencil className="-rotate-45" color="green" />}
            render={<LocalizedLink to="/workshop" />}
            size="xl"
            tone="green"
          >
            棋子工坊
          </DoodleButton>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          {(
            [
              "red",
              "blue",
              "green",
              "yellow",
              "purple",
              "pink",
              "plain",
              "ghost",
            ] as const
          ).map((t) => (
            <DoodleButton key={t} tone={t}>
              {t}
            </DoodleButton>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <DoodleButton size="xs">xs 好棋！</DoodleButton>
          <DoodleButton size="sm" tone="yellow">
            sm 复制
          </DoodleButton>
          <DoodleButton size="md" tone="red">
            md 再来一局
          </DoodleButton>
          <DoodleButton size="lg" tone="blue">
            lg 分享对局
          </DoodleButton>
          <DoodleButton disabled size="lg">
            开始对局（等待对手）
          </DoodleButton>
          <DoodleButton
            loading={loading}
            onClick={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 1500);
            }}
            tone="green"
          >
            {loading ? "正在铺纸…" : "点我 loading"}
          </DoodleButton>
        </div>
      </Section>

      <Section
        code={`<DoodleCard tape rotate={-1} className="p-6">…</DoodleCard>   tone: paper|white|ghost|red|blue…  tape: true|"top-left"|"top-right"|"corners"
<StickyNote tone="yellow|blue|green|pink" rotate={4}>…</StickyNote>   <Tape position="top" />`}
        title="卡片 / 便签 / 胶带"
      >
        <div className="grid gap-8 md:grid-cols-3">
          <DoodleCard className="p-6" tape>
            <h3 className="font-hand text-3xl">登录 / 注册</h3>
            <p className="mt-2 text-pencil-muted">
              登录后，积分、段位和你亲手画的棋子都会保存下来。
            </p>
          </DoodleCard>
          <DoodleCard className="p-6" rotate={1.6} tone="white">
            <Tape position="top-left" />
            <h3 className="font-hand text-3xl">白纸 + 斜胶带</h3>
            <p className="mt-2 text-pencil-muted">rotate={"{1.6}"}</p>
          </DoodleCard>
          <DoodleCard className="p-6 text-center" tone="red">
            <h3 className="text-2xl">纸飞机（我）</h3>
            <p className="text-pencil-muted">红方 · 墨客 · 1580</p>
            <p className="font-hand text-2xl text-crayon-green-text">
              ✓ 已准备
            </p>
          </DoodleCard>
          <DoodleCard
            className="grid min-h-40 place-items-center p-6"
            tone="ghost"
          >
            <span className="font-hand text-2xl text-crayon-blue">
              + 去绘制
            </span>
          </DoodleCard>
          <StickyNote className="w-56 text-2xl leading-snug" rotate={4}>
            对手一进房间，纸飞机会“嗖”地飞到你手机上 ✈
          </StickyNote>
          <div className="flex flex-wrap gap-4">
            <StickyNote className="text-xl" rotate={-3} tone="blue">
              被将军时只有能解将的走法会亮起哦
            </StickyNote>
            <StickyNote
              className="text-xl"
              rotate={2}
              tape={false}
              tone="green"
            >
              解锁成就「马踏连营」
            </StickyNote>
            <StickyNote className="text-3xl" rotate={-7} tone="pink">
              将军!
            </StickyNote>
          </div>
        </div>
      </Section>

      <Section
        code={`<DoodleSegmented value={v} onValueChange={setV} options={[{ value: "ranked", label: "积分赛" }, …]} tone="blue" />   variant="circle" → pencil loop
<DoodleTabs defaultValue="draw"><DoodleTabsList><DoodleTab value="draw">✎ 绘制</DoodleTab></DoodleTabsList><DoodleTabsPanel value="draw">…</DoodleTabsPanel></DoodleTabs>`}
        title="选择 / 标签页"
      >
        <div className="space-y-4 text-xl">
          <Row label="对局类型">
            <DoodleSegmented
              aria-label="对局类型"
              onValueChange={setMode}
              options={[
                { value: "ranked", label: "积分赛" },
                { value: "friendly", label: "友谊赛" },
              ]}
              value={mode}
            />
          </Row>
          <Row label="计时">
            <DoodleSegmented
              aria-label="计时"
              onValueChange={setTime}
              options={["5+3", "10+5", "15+10", "不限时"].map((v) => ({
                value: v,
                label: v,
              }))}
              tone="red"
              value={time}
              variant="circle"
            />
          </Row>
          <Row label="执子">
            <DoodleSegmented
              aria-label="执子"
              onValueChange={setSide}
              options={[
                { value: "r", label: "红方先手" },
                { value: "b", label: "黑方" },
                { value: "x", label: "随机", disabled: true },
              ]}
              outlined={false}
              tone="red"
              value={side}
              variant="circle"
            />
          </Row>
        </div>
        <DoodleTabs defaultValue="draw">
          <DoodleTabsList>
            <DoodleTab size="lg" value="draw">
              ✎ 绘制
            </DoodleTab>
            <DoodleTab size="lg" value="deco">
              装饰 & 套装
            </DoodleTab>
          </DoodleTabsList>
          <DoodleTabsPanel className="mt-3 font-hand text-2xl" value="draw">
            画布 · 一笔一笔画出你的马
          </DoodleTabsPanel>
          <DoodleTabsPanel className="mt-3 font-hand text-2xl" value="deco">
            贴纸、颜色、待机动画
          </DoodleTabsPanel>
        </DoodleTabs>
        <DoodleTabs defaultValue="chat">
          <DoodleTabsList>
            <DoodleTab value="chat" variant="underline">
              聊天
            </DoodleTab>
            <DoodleTab value="watch" variant="underline">
              观战 (12)
            </DoodleTab>
          </DoodleTabsList>
        </DoodleTabs>
      </Section>

      <Section
        code={`<DoodleInput placeholder="说点什么…" start={<span>🔗</span>} end={<DoodleButton size="sm">复制</DoodleButton>} />   <DoodleTextarea />
<DoodleToggle checked={on} onCheckedChange={setOn} label="允许对方用自定义棋子" hint="关掉则双方都用经典棋子" />`}
        title="输入 / 开关"
      >
        <div className="grid max-w-2xl gap-5">
          <DoodleInput
            end={
              <DoodleButton size="sm" tone="yellow">
                复制
              </DoodleButton>
            }
            readOnly
            start={<span aria-hidden="true">🔗</span>}
            value="papergenerals.com/r/7K3P"
          />
          <DoodleInput placeholder="输入房间号，如 7K3P" size="lg" />
          <DoodleInput aria-invalid placeholder="出错时是红笔" size="sm" />
          <DoodleTextarea placeholder="说点什么… ✎" rows={3} />
          <DoodleToggle
            checked={custom}
            hint="关掉则双方都用经典棋子"
            label="允许对方用自定义棋子"
            onCheckedChange={setCustom}
          />
          <DoodleToggle
            aria-label="小开关"
            checked={!custom}
            onCheckedChange={(v) => setCustom(!v)}
            size="sm"
          />
        </div>
      </Section>

      <Section
        code={`<DoodleProgress value={80} max={200} bonus={18} label="距书生还差 102 分" height={36} />`}
        title="进度 / 头像 / 标签"
      >
        <div className="max-w-2xl space-y-5">
          <DoodleProgress label="距「书生」还差 120 分" max={100} value={72} />
          <DoodleProgress bonus={18} height={36} max={200} value={80} />
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <DoodleAvatar name="纸飞机" size={70} tone="red" />
          <DoodleAvatar name="墨小白" size={50} tone="blue" />
          <DoodleAvatar name="" size={50} />
          <DoodleAvatar
            fallback={<Mushroom className="w-4/5" />}
            size={50}
            tone="red"
          />
          <DoodleAvatar name="Ada" size={34} src="/images/logo.svg" />
          <DoodleBadge tone="green">已完成 ✓</DoodleBadge>
          <DoodleBadge rotate={-4} tone="yellow">
            审核中…
          </DoodleBadge>
          <DoodleBadge tone="ghost">未绘制</DoodleBadge>
          <DoodleBadge tone="red">新棋子</DoodleBadge>
        </div>
      </Section>

      <Section
        code={`const ok = await askConfirm({ title: "认输吗？", description: "这一盘就算电脑赢啦。", confirmText: "认输", tone: "danger", onConfirm? })`}
        title="确认框"
      >
        <ConfirmDemo />
      </Section>

      <Section
        code={`<PageLoader label="正在进入房间…" />  <DoodleLoader label="电脑思考中…" delay={false} />  <DoodleButton loading>保存</DoodleButton>`}
        title="加载"
      >
        <div className="flex flex-wrap items-center gap-10">
          <PageLoader />
          <PageLoader label="正在进入房间…" />
          <div className="grid gap-3 text-xl">
            <DoodleLoader delay={false} label="电脑思考中…" />
            <DoodleLoader delay={false} label="重连中…" tone="red" />
            <DoodleLoader delay={false} label="读取战绩中…" tone="blue" />
            <DoodleButton loading tone="green">
              保存中…
            </DoodleButton>
          </div>
        </div>
      </Section>

      <Section
        code={`<Underline color="#e0572e">纸上谈兵</Underline>  <Scribble>马5进4</Scribble>  <Highlight>积分赛</Highlight>  <DoodleDivider label="或者" />`}
        title="手绘强调"
      >
        <p className="text-3xl leading-loose">
          在笔记本上，<Underline>和朋友杀一盘</Underline>。最佳一步：
          <Scribble color="#2a3488">马5进4</Scribble>，记得打
          <Highlight>积分赛</Highlight>。
        </p>
        <DoodleDivider label="或者" />
        <DoodleDivider dashed />
      </Section>

      <Section
        code={`<Sun /> <Rainbow /> <Cloud /> <StarGarland /> <Whale animate="bob" /> <Grass /> <Flower color="blue" /> <PaperPlane /> <Heart /> <Star color="green" /> <Mushroom /> <Pencil color="purple" /> <DoodleFace mood="open" />   — size with a width class`}
        title="装饰"
      >
        <PaperPage
          className="relative flex flex-wrap items-end gap-6 p-6"
          style={{ borderRadius: "var(--dd-wobble)" }}
          variant="ruled"
        >
          <Sun className="w-24" />
          <Rainbow className="w-56" />
          <Cloud className="w-24" />
          <Whale animate="bob" className="w-40" />
          <PaperPlane className="w-28" />
          <Grass className="w-12" />
          <Flower className="w-10" />
          <Flower className="w-10" color="blue" />
          <Flower className="w-10" color="yellow" />
          <Heart className="w-8" />
          <Star className="w-8" />
          <Star className="w-8" color="red" />
          <Star className="w-8" color="blue" />
          <Star className="w-8" color="green" />
          <Mushroom className="w-12" />
          <Pencil className="w-32" color="purple" />
          <DoodleFace className="w-10" />
          <DoodleFace className="w-10" mood="worried" />
        </PaperPage>
        <StarGarland className="w-full max-w-xl" />
      </Section>
    </div>
  );
}

function ConfirmDemo() {
  const [answer, setAnswer] = useState<string>("—");
  return (
    <div className="flex flex-wrap items-center gap-3">
      <DoodleButton
        onClick={async () =>
          setAnswer(
            String(
              await askConfirm({
                title: "认输吗？",
                description: "这一盘就算电脑赢啦。",
                confirmText: "认输",
                cancelText: "再想想",
                tone: "danger",
              })
            )
          )
        }
        tone="red"
      >
        危险：认输
      </DoodleButton>
      <DoodleButton
        onClick={async () =>
          setAnswer(
            String(
              await askConfirm({
                title: "换成「森林小队」？",
                description: "会替换现在整套棋子。",
                confirmText: "换上",
              })
            )
          )
        }
        tone="blue"
      >
        普通
      </DoodleButton>
      <DoodleButton
        onClick={async () =>
          setAnswer(
            String(
              await askConfirm({
                title: "删除这条反馈？",
                description: "删除后不能恢复。",
                confirmText: "删除",
                busyText: "删除中…",
                tone: "danger",
                onConfirm: () => new Promise((r) => setTimeout(r, 1500)),
              })
            )
          )
        }
      >
        带异步 onConfirm
      </DoodleButton>
      <span className="font-hand text-2xl text-ink-soft">回答：{answer}</span>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <span className="w-28 font-hand text-2xl text-ink-soft">{label}</span>
      {children}
    </div>
  );
}

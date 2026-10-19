import {
  AVATAR_BASES,
  AVATAR_BGS,
  AVATAR_COLORS,
  AVATAR_EXPRS,
  type AvatarConfig,
  avatarFromSeed,
  ROBOT_AVATAR,
} from "@papergenerals/game";
import { createFileRoute, notFound } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { DoodleCard, PgAvatar, Underline } from "@/components/doodle";
import {
  BASE_LABELS,
  BG_LABELS,
  COLOR_LABELS,
  EXPR_LABELS,
} from "@/game/avatar/meta";

/**
 * Unlisted preview of the 手绘组合头像: every element, random combinations
 * and the small sizes used in lists. `?n=40` random avatars, `?seed=x` a
 * different random batch, `?only=random|elements|sizes` one section.
 */
export const Route = createFileRoute("/{-$locale}/(app)/dev/avatars")({
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound();
  },
  validateSearch: (s: Record<string, unknown>) => ({
    n: typeof s.n === "number" ? s.n : undefined,
    seed: typeof s.seed === "string" ? s.seed : undefined,
    only: typeof s.only === "string" ? s.only : undefined,
  }),
  head: () => ({
    meta: [
      { title: "头像预览 · 纸上谈兵" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AvatarsPreview,
});

function Section({
  title,
  note,
  children,
}: {
  title: string;
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h2 className="flex flex-wrap items-baseline gap-x-4 font-hand text-4xl">
        <Underline color="#4357b8">{title}</Underline>
        {note && (
          <small className="font-cute text-base text-faint">{note}</small>
        )}
      </h2>
      {children}
    </section>
  );
}

function Cell({
  config,
  label,
  size = 96,
}: {
  config: AvatarConfig;
  label?: string;
  size?: number;
}) {
  return (
    <figure className="flex flex-col items-center gap-1">
      <PgAvatar config={config} size={size} />
      {label && (
        <figcaption className="font-cute text-sm text-pencil">
          {label}
        </figcaption>
      )}
    </figure>
  );
}

const plain = (o: Partial<AvatarConfig>): AvatarConfig => ({
  v: 1,
  base: "cat",
  expr: "smile",
  bg: "grid",
  stickers: [],
  ...o,
});

function AvatarsPreview() {
  const { n = 40, seed = "pg", only } = Route.useSearch();
  const show = (s: string) => !only || only === s;
  const random = Array.from({ length: n }, (_, i) =>
    avatarFromSeed(`${seed}-${i}`)
  );
  return (
    <div
      className="relative mx-auto max-w-6xl space-y-12 px-4 py-10 md:px-8"
      data-testid="avatars-preview"
    >
      <header>
        <h1 className="font-brush text-5xl md:text-6xl">手绘组合头像预览</h1>
        <p className="mt-2 font-hand text-2xl text-pencil">
          开发用 · {AVATAR_BASES.length} 个角色 · {AVATAR_EXPRS.length} 种表情 ·{" "}
          {AVATAR_BGS.length} 种背景 · {AVATAR_COLORS.length} 种配色 + 贴纸 ·
          ?n=40&seed=pg&only=random|elements|sizes
        </p>
      </header>

      {show("random") && (
        <Section title="随机头像" note={`${n} 个 · seed「${seed}」`}>
          <DoodleCard className="p-4 sm:p-6" data-testid="avatars-random">
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
              {random.map((c, i) => (
                <Cell key={i} config={c} size={104} />
              ))}
            </div>
          </DoodleCard>
        </Section>
      )}

      {show("elements") && (
        <Section title="元素" note="角色（原色）· 表情 · 背景 · 配色">
          <DoodleCard
            className="space-y-6 p-4 sm:p-6"
            data-testid="avatars-elements"
          >
            <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
              {AVATAR_BASES.map((base) => (
                <Cell
                  key={base}
                  config={plain({ base })}
                  label={BASE_LABELS[base]}
                />
              ))}
            </div>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {AVATAR_EXPRS.map((expr) => (
                <Cell
                  key={expr}
                  config={plain({ base: "bear", expr, bg: "dots" })}
                  label={EXPR_LABELS[expr]}
                />
              ))}
            </div>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {AVATAR_BGS.map((bg) => (
                <Cell
                  key={bg}
                  config={plain({ base: "bunny", bg, expr: "laugh" })}
                  label={BG_LABELS[bg]}
                />
              ))}
            </div>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {AVATAR_COLORS.map((color) => (
                <Cell
                  key={color}
                  config={plain({ base: "fox", color, bg: "rays" })}
                  label={COLOR_LABELS[color]}
                />
              ))}
            </div>
            <p className="font-hand text-2xl">每个角色 × 每种表情</p>
            <div className="grid grid-cols-6 gap-2">
              {AVATAR_BASES.flatMap((base, i) =>
                AVATAR_EXPRS.map((expr) => (
                  <Cell
                    key={base + expr}
                    config={plain({ base, expr, bg: AVATAR_BGS[i % 6]! })}
                    size={72}
                  />
                ))
              )}
            </div>
            <p className="font-hand text-2xl">人机对战的电脑</p>
            <Cell config={ROBOT_AVATAR} label="机器人" />
          </DoodleCard>
        </Section>
      )}

      {only === "large" && (
        <Section title="大图" note="编辑器尺寸 220px">
          <DoodleCard className="p-4" data-testid="avatars-large">
            <div className="grid grid-cols-4 gap-4">
              {AVATAR_BASES.map((base, i) => (
                <Cell
                  key={base}
                  config={plain({
                    base,
                    expr: AVATAR_EXPRS[i % 6]!,
                    bg: AVATAR_BGS[(i * 5) % 6]!,
                  })}
                  label={BASE_LABELS[base]}
                  size={220}
                />
              ))}
            </div>
          </DoodleCard>
        </Section>
      )}

      {show("sizes") && (
        <Section title="小尺寸" note="列表 24px · 页头 36px · 卡片 54px">
          <DoodleCard className="space-y-3 p-4" data-testid="avatars-sizes">
            {[24, 36, 54].map((size) => (
              <div key={size} className="flex flex-wrap items-center gap-2">
                {random.slice(0, 16).map((c, i) => (
                  <PgAvatar key={i} config={c} size={size} />
                ))}
              </div>
            ))}
          </DoodleCard>
        </Section>
      )}
    </div>
  );
}

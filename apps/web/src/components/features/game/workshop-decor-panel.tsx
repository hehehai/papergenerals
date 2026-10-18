/**
 * Controls of the workshop's 装饰 panel (mockup 05, right): 一键装扮 themes,
 * the sticker palette (one tab per category), the selected sticker's size /
 * rotation / colour, and the set's idle and capture animations.
 */
import {
  CAPTURE_ANIMS,
  type CaptureAnim,
  IDLE_ANIMS,
  type IdleAnim,
  MAX_STICKERS,
  type Sticker,
  STICKER_SCALE_MAX,
  STICKER_SCALE_MIN,
  type StickerId,
} from "@papergenerals/game";
import { type ReactNode, useState } from "react";
import { DoodleButton, DoodleSegmented, RoughBox } from "@/components/doodle";
import { INK } from "@/game/art";
import {
  STICKER_CATEGORIES,
  STICKER_COLORS,
  STICKER_INFO,
  stickerCategoryOf,
  stickerIdsOf,
} from "@/game/stickers";
import { DECOR_THEMES, type DecorTheme } from "@/game/stickers/themes";
import { CaptureIcon, DoodleRange, Swatch } from "./workshop-ui";

const IDLE_LABELS: Record<IdleAnim, [string, string]> = {
  breathe: ["呼吸 ◌", "鼓起来又瘪下去"],
  sway: ["摇摆 ≈", "左右晃悠"],
  bounce: ["跳跳 ⌒", "原地蹦蹦跳"],
  still: ["不动 ·", "站得笔直"],
};
const CAPTURE_LABELS: Record<CaptureAnim, [string, string]> = {
  scribble: ["墨迹涂掉", "一团墨线划掉，转着圈飞走"],
  crumple: ["纸团飞走", "揉成纸团，扔到一边"],
  eraser: ["橡皮擦除", "橡皮从上往下擦掉"],
};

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
    <section className="mt-4">
      <h3 className="mb-1.5 flex flex-wrap items-baseline gap-x-2.5 font-hand text-[26px] leading-tight text-ink-soft">
        {title}
        {note && (
          <small className="font-cute text-[15px] text-faint">{note}</small>
        )}
      </h3>
      {children}
    </section>
  );
}

export interface DecorControlsProps {
  stickers: Sticker[];
  armed: StickerId | null;
  onArm: (id: StickerId | null) => void;
  thumbs: Record<StickerId, string> | null;
  selected: Sticker | null;
  onPatch: (patch: Partial<Sticker>) => void;
  onRemove: () => void;
  onClear: () => void;
  /** 一键装扮: put a theme on all 7 pieces (null = remove all stickers). */
  onTheme: (theme: DecorTheme | null) => void;
  idle: IdleAnim;
  capture: CaptureAnim;
  onIdle: (a: IdleAnim) => void;
  /** Pick a capture animation (and play it in the preview). */
  onCapture: (a: CaptureAnim) => void;
  onPreviewCapture: () => void;
  onSave: () => void;
  /** Extra sections before the buttons (the 「声音」 picker). */
  extra?: ReactNode;
}

export function DecorControls({
  stickers,
  armed,
  onArm,
  thumbs,
  selected: sel,
  onPatch,
  onRemove,
  onClear,
  onTheme,
  idle,
  capture,
  onIdle,
  onCapture,
  onPreviewCapture,
  onSave,
  extra,
}: DecorControlsProps) {
  const [tab, setTab] = useState(STICKER_CATEGORIES[0].id);
  // selecting a sticker on the canvas shows its tab
  const selTab = sel ? stickerCategoryOf(sel.id).id : null;
  const [lastSel, setLastSel] = useState<string | null>(null);
  if (selTab !== lastSel) {
    setLastSel(selTab);
    if (selTab) setTab(selTab);
  }
  const cat =
    STICKER_CATEGORIES.find((c) => c.id === tab) ?? STICKER_CATEGORIES[0];
  return (
    <>
      <Section title="一键装扮" note="7 种棋子一起换上，再逐个微调">
        <div
          className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1"
          data-testid="decor-themes"
        >
          {DECOR_THEMES.map((t) => (
            <button
              key={t.id}
              type="button"
              data-theme={t.id}
              onClick={() => onTheme(t)}
              className="dd-focus relative isolate shrink-0 px-3 py-1 font-hand text-xl whitespace-nowrap transition-transform hover:-rotate-2"
            >
              <RoughBox
                bg="#fff8e6"
                fill="#f6d27a"
                hachureGap={9}
                radius={10}
                stroke="#8a6a20"
                strokeWidth={1.6}
              />
              {t.emoji ? `${t.emoji} ` : ""}
              {t.name}
            </button>
          ))}
          <button
            type="button"
            data-theme="none"
            onClick={() => onTheme(null)}
            className="dd-focus relative isolate shrink-0 px-3 py-1 font-hand text-xl whitespace-nowrap text-ink-soft transition-transform hover:-rotate-2"
          >
            <RoughBox
              bg="#fffdf6"
              radius={10}
              stroke="#9a93a0"
              strokeWidth={1.3}
            />
            ✕ 清除装饰
          </button>
        </div>
      </Section>

      <Section
        title="贴纸"
        note={`已贴 ${stickers.length}/${MAX_STICKERS} · 先点贴纸，再点画布放上去；拖动摆放，滚轮缩放`}
      >
        <div
          className="-mx-1 mb-2 flex gap-1.5 overflow-x-auto px-1 pb-1"
          role="tablist"
          aria-label="贴纸分类"
          data-testid="sticker-tabs"
        >
          {STICKER_CATEGORIES.map((c) => {
            const on = c.id === cat.id;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={on}
                data-category={c.id}
                onClick={() => setTab(c.id)}
                className="dd-focus relative isolate shrink-0 px-3 py-0.5 font-hand text-lg whitespace-nowrap transition-transform hover:-rotate-2"
              >
                <RoughBox
                  shape="pill"
                  bg={on ? "#fdeee2" : "#fffdf6"}
                  stroke={on ? "#e0572e" : "#9a93a0"}
                  strokeWidth={on ? 2 : 1.3}
                />
                {c.label}
                <small className="ml-1 font-cute text-xs text-faint">
                  {stickerIdsOf(c).length}
                </small>
              </button>
            );
          })}
        </div>
        <div
          className="grid grid-cols-5 gap-2 sm:grid-cols-8"
          role="tabpanel"
          aria-label={cat.label}
        >
          {stickerIdsOf(cat).map((id) => {
            const on = armed === id;
            return (
              <button
                key={id}
                type="button"
                title={STICKER_INFO[id].label}
                aria-label={STICKER_INFO[id].label}
                aria-pressed={on}
                data-sticker={id}
                onClick={() => onArm(on ? null : id)}
                className="dd-focus relative isolate flex aspect-square items-center justify-center p-1.5 transition-transform hover:-rotate-3"
              >
                <RoughBox
                  bg={on ? "#fdeee2" : "#fff"}
                  radius={10}
                  stroke={on ? "#e0572e" : "#4a4558"}
                  strokeWidth={on ? 2.4 : 1.3}
                />
                {thumbs && (
                  <img
                    src={thumbs[id]}
                    alt=""
                    className="size-full object-contain"
                    draggable={false}
                  />
                )}
              </button>
            );
          })}
        </div>
      </Section>

      <Section
        title="颜色"
        note={
          sel
            ? `点缀色 · 选中的「${STICKER_INFO[sel.id].label}」`
            : "先点画布上的贴纸选中它，再换颜色"
        }
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {STICKER_COLORS.map(([c, label]) => (
            <Swatch
              key={c ?? "own"}
              label={label}
              disabled={!sel}
              selected={!!sel && sel.color === c}
              onClick={() => onPatch({ color: c })}
              color={
                c === undefined
                  ? "#fffdf6"
                  : c === "auto"
                    ? `linear-gradient(90deg, ${INK.r} 50%, ${INK.b} 50%)`
                    : c
              }
            >
              {c === undefined ? (
                <span className="text-ink">原</span>
              ) : c === "auto" ? (
                "阵"
              ) : null}
            </Swatch>
          ))}
        </div>
        {sel && (
          <div className="mt-2 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 text-base">
            <span>大小</span>
            <DoodleRange
              aria-label="大小"
              min={STICKER_SCALE_MIN}
              max={STICKER_SCALE_MAX}
              step={0.05}
              value={sel.scale}
              onChange={(v) => onPatch({ scale: v })}
            />
            <span>旋转</span>
            <DoodleRange
              aria-label="旋转"
              min={-180}
              max={180}
              step={5}
              value={Math.round((sel.rot * 180) / Math.PI)}
              onChange={(v) => onPatch({ rot: (v * Math.PI) / 180 })}
            />
          </div>
        )}
        <div className="mt-2 flex flex-wrap gap-2">
          {sel && (
            <DoodleButton size="xs" tone="pink" onClick={onRemove}>
              删除这张（Delete）
            </DoodleButton>
          )}
          {stickers.length > 0 && (
            <DoodleButton size="xs" tone="ghost" onClick={onClear}>
              撕掉全部贴纸
            </DoodleButton>
          )}
        </div>
      </Section>

      <Section title="待机动画" note="整套棋子一起">
        <DoodleSegmented
          aria-label="待机动画"
          tone="red"
          value={idle}
          onValueChange={onIdle}
          options={IDLE_ANIMS.map((a) => ({
            value: a,
            label: <span title={IDLE_LABELS[a][1]}>{IDLE_LABELS[a][0]}</span>,
          }))}
        />
      </Section>

      <Section title="吃子动画" note="你的棋子吃掉对手时的演出">
        <div
          className="grid grid-cols-3 gap-2 sm:gap-3"
          data-testid="anim-panel"
        >
          {CAPTURE_ANIMS.map((a) => {
            const on = capture === a;
            return (
              <button
                key={a}
                type="button"
                data-capture={a}
                aria-pressed={on}
                title={CAPTURE_LABELS[a][1]}
                className="dd-focus relative isolate flex flex-col items-center px-1 pt-1 pb-1.5 text-base transition-transform hover:-rotate-1"
                onClick={() => onCapture(a)}
              >
                <RoughBox
                  bg={on ? "#fdeee2" : "#fffdf6"}
                  radius={10}
                  stroke={on ? "#8f3a20" : "#4a4558"}
                  strokeWidth={on ? 2.2 : 1.4}
                />
                <CaptureIcon kind={a} />
                <span className="whitespace-nowrap">
                  {CAPTURE_LABELS[a][0]}
                  {on ? " ✓" : ""}
                </span>
              </button>
            );
          })}
        </div>
      </Section>

      {extra}

      <div className="mt-5 flex flex-wrap justify-end gap-3">
        <DoodleButton size="sm" onClick={onPreviewCapture}>
          ▶ 预览吃子动画
        </DoodleButton>
        <DoodleButton size="sm" tone="green" onClick={onSave}>
          保存装饰
        </DoodleButton>
      </div>
    </>
  );
}

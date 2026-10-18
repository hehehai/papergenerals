/**
 * 换头像: the 手绘组合头像 editor — a big live preview (stickers can be
 * dragged on it), one row of thumbnails per element (drawn with the other
 * current choices), the sticker palette by category with position presets,
 * size / rotation / colour, and 随机一个 / 恢复 / 保存.
 */
import {
  AVATAR_ANCHORS,
  AVATAR_BASES,
  AVATAR_BGS,
  AVATAR_COLORS,
  AVATAR_EXPRS,
  type AvatarConfig,
  MAX_AVATAR_STICKERS,
  randomAvatar,
  type Sticker,
  STICKER_SCALE_MAX,
  STICKER_SCALE_MIN,
  type StickerId,
  serializeAvatar,
} from "@papergenerals/game";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { DoodleButton, PgAvatar, RoughBox } from "@/components/doodle";
import { DoodleRange, Swatch } from "@/components/features/game/workshop-ui";
import { preloadAvatarRenderer } from "@/game/avatar/use-avatar-url";
import {
  AVATAR_FURS,
  BASE_LABELS,
  BG_LABELS,
  COLOR_LABELS,
  EXPR_LABELS,
} from "@/game/avatar/meta";
import {
  STICKER_CATEGORIES,
  STICKER_INFO,
  stickerCanvases,
  stickerCategoryOf,
  stickerIdsOf,
  stickerThumbs,
} from "@/game/stickers";
import { cn } from "@/lib/utils";

/** Sticker tints on avatars (undefined = the sticker's own colour). */
const AVATAR_STICKER_COLORS: [Sticker["color"], string][] = [
  [undefined, "原色"],
  ["#e03131", "红"],
  ["#f06595", "粉"],
  ["#f2b705", "金"],
  ["#37b24d", "绿"],
  ["#339af0", "天蓝"],
  ["#5f3dc4", "紫"],
  ["#2b2420", "墨"],
];

/** Preset spots (0..1, y up) — handier than dragging on a phone. */
const SPOTS: { id: string; label: string; x: number; y: number }[] = [
  { id: "top", label: "头顶", x: 0.5, y: AVATAR_ANCHORS.top[1] + 0.04 },
  { id: "tl", label: "左上", x: 0.24, y: 0.78 },
  { id: "tr", label: "右上", x: 0.76, y: 0.78 },
  { id: "face", label: "脸上", x: 0.5, y: AVATAR_ANCHORS.eyes[1] },
  { id: "chest", label: "胸前", x: 0.5, y: 0.2 },
  { id: "bl", label: "左下", x: 0.2, y: 0.2 },
  { id: "br", label: "右下", x: 0.8, y: 0.2 },
];

/** Where a new sticker goes, by its category. */
function placeNew(id: StickerId, taken: Sticker[]): Sticker {
  const cat = stickerCategoryOf(id).id;
  const spot =
    cat === "headwear"
      ? SPOTS[0]!
      : cat === "face"
        ? SPOTS[3]!
        : cat === "accessory"
          ? SPOTS[4]!
          : (SPOTS.slice(1).find(
              (s) =>
                !taken.some((t) => Math.hypot(t.x - s.x, t.y - s.y) < 0.12) &&
                s.id !== "face" &&
                s.id !== "chest"
            ) ?? SPOTS[6]!);
  return {
    id,
    x: spot.x,
    y: spot.y,
    scale: cat === "headwear" ? 1.6 : cat === "face" ? 1.2 : 0.9,
    rot: 0,
  };
}

const r3 = (n: number) => Math.round(n * 1000) / 1000;

// ---------------------------------------------------------------- pieces

function Row({
  title,
  note,
  children,
}: {
  title: string;
  note?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="mt-4 first:mt-0">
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

function Choice({
  selected,
  label,
  onClick,
  children,
  testId,
}: {
  selected: boolean;
  label: string;
  onClick: () => void;
  children: ReactNode;
  testId?: string;
}) {
  return (
    <button
      aria-label={label}
      aria-pressed={selected}
      className="dd-focus relative isolate flex flex-col items-center gap-0.5 px-0.5 pt-1 pb-0.5 transition-transform hover:-rotate-2"
      data-choice={testId}
      onClick={onClick}
      title={label}
      type="button"
    >
      <RoughBox
        bg={selected ? "#fdeee2" : "transparent"}
        radius={12}
        stroke={selected ? "#e0572e" : "transparent"}
        strokeWidth={selected ? 2.2 : 0}
      />
      {children}
      <span
        className={cn(
          "max-w-full truncate font-cute text-[13px] leading-tight",
          selected ? "text-ink" : "text-pencil"
        )}
      >
        {label}
      </span>
    </button>
  );
}

const tinted = new Map<string, string>();
function stickerUrl(s: Sticker, config: AvatarConfig) {
  const fur = config.color ? AVATAR_FURS[config.color].fill : "#e8643a";
  const color = !s.color
    ? STICKER_INFO[s.id].color
    : s.color === "auto"
      ? fur
      : s.color;
  const key = `${s.id}|${color}`;
  let u = tinted.get(key);
  if (!u) {
    u = stickerCanvases(s.id, color).front.toDataURL();
    tinted.set(key, u);
  }
  return u;
}

/** Big preview: the avatar without stickers + draggable sticker images. */
function Preview({
  config,
  size,
  selected,
  onSelect,
  onMove,
}: {
  config: AvatarConfig;
  size: number;
  selected: number | null;
  onSelect: (i: number | null) => void;
  onMove: (i: number, x: number, y: number) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const bare = useMemo(
    () => ({ ...config, stickers: [] }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.base, config.expr, config.bg, config.color]
  );
  const drag = useRef<{ i: number; dx: number; dy: number } | null>(null);
  const toUnit = (e: React.PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    return [(e.clientX - r.left) / r.width, 1 - (e.clientY - r.top) / r.height];
  };
  return (
    <div
      className="relative touch-none select-none"
      data-testid="avatar-preview"
      // stickers stop propagation: anything else deselects
      onPointerDown={() => onSelect(null)}
      ref={box}
      style={{ width: size, height: size }}
    >
      <PgAvatar config={bare} size={size} />
      {config.stickers.map((s, i) => {
        const w = 0.3 * s.scale * size;
        return (
          <img
            alt={STICKER_INFO[s.id].label}
            className={cn(
              "absolute cursor-grab active:cursor-grabbing",
              selected === i &&
                "rounded-full outline-2 outline-[#e0572e] outline-dashed outline-offset-[-6px]"
            )}
            data-sticker={s.id}
            draggable={false}
            key={`${s.id}-${i}`}
            onPointerDown={(e) => {
              e.stopPropagation();
              onSelect(i);
              e.currentTarget.setPointerCapture(e.pointerId);
              const [ux, uy] = toUnit(e);
              drag.current = { i, dx: s.x - ux!, dy: s.y - uy! };
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || d.i !== i) return;
              const [ux, uy] = toUnit(e);
              onMove(
                i,
                r3(Math.min(1, Math.max(0, ux! + d.dx))),
                r3(Math.min(1, Math.max(0, uy! + d.dy)))
              );
            }}
            onPointerUp={() => {
              drag.current = null;
            }}
            src={stickerUrl(s, config)}
            style={{
              width: w,
              height: w,
              left: s.x * size - w / 2,
              top: (1 - s.y) * size - w / 2,
              transform: `rotate(${-s.rot}rad)`,
            }}
          />
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- editor

export interface AvatarEditorProps {
  /** The avatar as saved (or the fixed one when nothing is saved yet). */
  saved: AvatarConfig;
  /** Save it; resolves when stored. */
  onSave: (config: AvatarConfig) => Promise<unknown>;
  saving?: boolean;
}

export function AvatarEditor({ saved, onSave, saving }: AvatarEditorProps) {
  const [draft, setDraft] = useState<AvatarConfig>(saved);
  const [sel, setSel] = useState<number | null>(null);
  const [tab, setTab] = useState(STICKER_CATEGORIES[0].id);
  const [mounted, setMounted] = useState(false);
  const [wide, setWide] = useState(true);
  useEffect(() => {
    setMounted(true);
    void preloadAvatarRenderer();
    const mq = window.matchMedia("(min-width: 640px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  const savedKey = serializeAvatar(saved);
  // a newer saved avatar (after saving) becomes the draft's baseline
  const [lastSaved, setLastSaved] = useState(savedKey);
  if (lastSaved !== savedKey) {
    setLastSaved(savedKey);
    setDraft(saved);
    setSel(null);
  }
  const dirty = serializeAvatar(draft) !== savedKey;
  const thumbs = mounted ? stickerThumbs() : null;
  const cat =
    STICKER_CATEGORIES.find((c) => c.id === tab) ?? STICKER_CATEGORIES[0];
  const selected = sel !== null ? (draft.stickers[sel] ?? null) : null;
  const full = draft.stickers.length >= MAX_AVATAR_STICKERS;

  const set = (patch: Partial<AvatarConfig>) =>
    setDraft((d) => ({ ...d, ...patch }));
  const patchSticker = (i: number, patch: Partial<Sticker>) =>
    setDraft((d) => ({
      ...d,
      stickers: d.stickers.map((s, k) => (k === i ? { ...s, ...patch } : s)),
    }));
  const removeSticker = (i: number) => {
    setDraft((d) => ({ ...d, stickers: d.stickers.filter((_, k) => k !== i) }));
    setSel(null);
  };
  const addSticker = (id: StickerId) => {
    if (full) return;
    const s = placeNew(id, draft.stickers);
    setDraft((d) => ({ ...d, stickers: [...d.stickers, s] }));
    setSel(draft.stickers.length);
  };
  // thumbnails: the other current choices, no stickers
  const look = (patch: Partial<AvatarConfig>): AvatarConfig => ({
    ...draft,
    stickers: [],
    ...patch,
  });
  const thumb = wide ? 64 : 52;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (sel === null) return;
      const t = e.target as HTMLElement | null;
      if (t && /^(INPUT|TEXTAREA)$/.test(t.tagName)) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        e.preventDefault();
        removeSticker(sel);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div
      className="grid gap-6 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:gap-8"
      data-testid="avatar-editor"
    >
      {/* preview + actions */}
      <div className="flex flex-col items-center gap-3 md:sticky md:top-24 md:self-start">
        {mounted ? (
          <Preview
            config={draft}
            onMove={(i, x, y) => patchSticker(i, { x, y })}
            onSelect={setSel}
            selected={sel}
            size={wide ? 240 : 200}
          />
        ) : (
          <PgAvatar config={draft} size={wide ? 240 : 200} />
        )}
        <p className="text-center font-hand text-lg text-pencil leading-snug">
          {draft.stickers.length
            ? "拖动贴纸摆位置，点一下选中它"
            : "从下面挑角色、表情、背景，再贴几张贴纸"}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <DoodleButton
            data-testid="avatar-random"
            onClick={() => {
              setDraft(randomAvatar());
              setSel(null);
            }}
            size="sm"
            tone="yellow"
          >
            🎲 随机一个
          </DoodleButton>
          <DoodleButton
            data-testid="avatar-reset"
            disabled={!dirty}
            onClick={() => {
              setDraft(saved);
              setSel(null);
            }}
            size="sm"
            tone="ghost"
          >
            恢复
          </DoodleButton>
          <DoodleButton
            data-testid="avatar-save"
            disabled={!dirty || saving}
            onClick={() => void onSave(draft)}
            size="sm"
            tone="green"
          >
            {saving ? "保存中…" : dirty ? "保存" : "已保存 ✓"}
          </DoodleButton>
        </div>
      </div>

      {/* choices */}
      <div className="min-w-0">
        <Row title="角色" note={`${AVATAR_BASES.length} 个`}>
          <div className="grid grid-cols-4 gap-1 sm:grid-cols-6">
            {AVATAR_BASES.map((base) => (
              <Choice
                key={base}
                label={BASE_LABELS[base]}
                onClick={() => set({ base })}
                selected={draft.base === base}
                testId={`base-${base}`}
              >
                <PgAvatar config={look({ base })} size={thumb} />
              </Choice>
            ))}
          </div>
        </Row>

        <Row title="表情">
          <div className="grid grid-cols-6 gap-1">
            {AVATAR_EXPRS.map((expr) => (
              <Choice
                key={expr}
                label={EXPR_LABELS[expr]}
                onClick={() => set({ expr })}
                selected={draft.expr === expr}
                testId={`expr-${expr}`}
              >
                <PgAvatar config={look({ expr })} size={thumb * 0.8} />
              </Choice>
            ))}
          </div>
        </Row>

        <Row title="背景">
          <div className="grid grid-cols-6 gap-1">
            {AVATAR_BGS.map((bg) => (
              <Choice
                key={bg}
                label={BG_LABELS[bg]}
                onClick={() => set({ bg })}
                selected={draft.bg === bg}
                testId={`bg-${bg}`}
              >
                <PgAvatar config={look({ bg })} size={thumb * 0.8} />
              </Choice>
            ))}
          </div>
        </Row>

        <Row title="配色" note="角色的主色">
          <div className="grid grid-cols-7 gap-1">
            <Choice
              label="原色"
              onClick={() => set({ color: undefined })}
              selected={!draft.color}
              testId="color-none"
            >
              <PgAvatar
                config={look({ color: undefined })}
                size={thumb * 0.7}
              />
            </Choice>
            {AVATAR_COLORS.map((color) => (
              <Choice
                key={color}
                label={COLOR_LABELS[color]}
                onClick={() => set({ color })}
                selected={draft.color === color}
                testId={`color-${color}`}
              >
                <PgAvatar config={look({ color })} size={thumb * 0.7} />
              </Choice>
            ))}
          </div>
        </Row>

        <Row
          title="贴纸"
          note={`已贴 ${draft.stickers.length}/${MAX_AVATAR_STICKERS}${full ? " · 贴满了，先删掉一张" : " · 点一张贴上去"}`}
        >
          <div
            aria-label="贴纸分类"
            className="mb-2 grid grid-cols-3 gap-1.5 pb-1 sm:flex sm:flex-wrap"
            role="tablist"
          >
            {STICKER_CATEGORIES.map((c) => {
              const on = c.id === cat.id;
              return (
                <button
                  aria-selected={on}
                  className="dd-focus relative isolate shrink-0 px-2 py-0.5 font-hand text-lg whitespace-nowrap transition-transform hover:-rotate-2 sm:px-3"
                  data-category={c.id}
                  key={c.id}
                  onClick={() => setTab(c.id)}
                  role="tab"
                  type="button"
                >
                  <RoughBox
                    bg={on ? "#fdeee2" : "#fffdf6"}
                    shape="pill"
                    stroke={on ? "#e0572e" : "#9a93a0"}
                    strokeWidth={on ? 2 : 1.3}
                  />
                  {c.label}
                </button>
              );
            })}
          </div>
          <div
            aria-label={cat.label}
            className="grid grid-cols-6 gap-1.5 sm:grid-cols-9"
            role="tabpanel"
          >
            {stickerIdsOf(cat).map((id) => (
              <button
                aria-label={STICKER_INFO[id].label}
                className="dd-focus relative isolate flex aspect-square items-center justify-center p-1 transition-transform hover:-rotate-3 disabled:cursor-not-allowed disabled:opacity-40"
                data-sticker={id}
                disabled={full}
                key={id}
                onClick={() => addSticker(id)}
                title={STICKER_INFO[id].label}
                type="button"
              >
                <RoughBox
                  bg="#fff"
                  radius={10}
                  stroke="#4a4558"
                  strokeWidth={1.2}
                />
                {thumbs && (
                  <img
                    alt=""
                    className="size-full object-contain"
                    draggable={false}
                    src={thumbs[id]}
                  />
                )}
              </button>
            ))}
          </div>

          {draft.stickers.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="font-cute text-[15px] text-pencil">已贴：</span>
              {draft.stickers.map((s, i) => (
                <button
                  aria-pressed={sel === i}
                  className="dd-focus relative isolate flex items-center gap-1 px-2 py-0.5 font-cute text-[15px]"
                  key={`${s.id}-${i}`}
                  onClick={() => setSel(sel === i ? null : i)}
                  type="button"
                >
                  <RoughBox
                    bg={sel === i ? "#fdeee2" : "#fffdf6"}
                    shape="pill"
                    stroke={sel === i ? "#e0572e" : "#9a93a0"}
                    strokeWidth={sel === i ? 2 : 1.2}
                  />
                  {thumbs && (
                    <img alt="" className="size-6" src={thumbs[s.id]} />
                  )}
                  {STICKER_INFO[s.id].label}
                </button>
              ))}
            </div>
          )}

          {selected && sel !== null && (
            <div
              className="mt-3 space-y-2 rounded-xl border-[1.5px] border-dashed border-[#c9bfae] bg-[#fffdf6]/70 px-3 py-2.5"
              data-testid="sticker-controls"
            >
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-cute text-[15px]">位置</span>
                {SPOTS.map((p) => (
                  <DoodleButton
                    key={p.id}
                    onClick={() => patchSticker(sel, { x: p.x, y: p.y })}
                    size="xs"
                    tone="ghost"
                  >
                    {p.label}
                  </DoodleButton>
                ))}
              </div>
              <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 font-cute text-[15px]">
                <span>大小</span>
                <DoodleRange
                  aria-label="大小"
                  max={STICKER_SCALE_MAX}
                  min={STICKER_SCALE_MIN}
                  onChange={(v) => patchSticker(sel, { scale: r3(v) })}
                  step={0.05}
                  value={selected.scale}
                />
                <span>旋转</span>
                <DoodleRange
                  aria-label="旋转"
                  max={180}
                  min={-180}
                  onChange={(v) =>
                    patchSticker(sel, { rot: r3((v * Math.PI) / 180) })
                  }
                  step={5}
                  value={Math.round((selected.rot * 180) / Math.PI)}
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-cute text-[15px]">颜色</span>
                {AVATAR_STICKER_COLORS.map(([c, label]) => (
                  <Swatch
                    color={c ?? "#fffdf6"}
                    key={c ?? "own"}
                    label={label}
                    onClick={() => patchSticker(sel, { color: c })}
                    selected={selected.color === c}
                  >
                    {c === undefined ? (
                      <span className="text-ink">原</span>
                    ) : null}
                  </Swatch>
                ))}
              </div>
              <DoodleButton
                onClick={() => removeSticker(sel)}
                size="xs"
                tone="pink"
              >
                撕掉这张
              </DoodleButton>
            </div>
          )}
        </Row>
      </div>
    </div>
  );
}

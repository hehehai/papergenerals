/**
 * 换头像: the 手绘组合头像 editor — a big live preview (stickers can be
 * dragged on it), one row of thumbnails per element (drawn with the other
 * current choices), the sticker palette by category with position presets,
 * size / rotation / colour, and 随机一个 / 恢复 / 保存.
 *
 * Order of drawing: the big preview first (straight onto a canvas, see
 * AvatarCanvas), then the thumbnails in small batches (the avatar queue of
 * use-avatar-url.ts and useStickerThumbs). On phones a smaller copy of the
 * preview sticks under the header once the big one scrolls away.
 */
import {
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
import { useCallback, useEffect, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  DoodleButton,
  DoodleRange,
  PgAvatar,
  RoughBox,
  Swatch,
} from "@/components/doodle";
import { preloadAvatarRenderer } from "@/game/avatar/use-avatar-url";
import { useAvatarText } from "@/game/avatar/avatar-text";
import { STICKER_CATEGORIES, stickerIdsOf } from "@/game/stickers";
import { useStickerText } from "@/game/stickers/sticker-text";
import { useStickerThumbs } from "@/game/stickers/use-sticker-thumbs";
import { cn } from "@/lib/utils";

import { Choice, Preview, Row } from "./avatar-editor-parts";
import { AVATAR_STICKER_COLORS, placeNew, r3, SPOTS } from "./avatar-stickers";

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
  const c = useIntlayer("avatar-editor");
  const names = useAvatarText();
  const stickerText = useStickerText();
  const [tab, setTab] = useState(STICKER_CATEGORIES[0].id);
  const [mounted, setMounted] = useState(false);
  const [wide, setWide] = useState(true);
  /** md and up: two columns, the preview column sticks (no mini preview). */
  const [twoCols, setTwoCols] = useState(true);
  const [large, setLarge] = useState(true);
  useEffect(() => {
    setMounted(true);
    void preloadAvatarRenderer();
    const queries = [
      ["(min-width: 640px)", setWide],
      ["(min-width: 768px)", setTwoCols],
      ["(min-width: 1024px)", setLarge],
    ] as const;
    const offs = queries.map(([q, set]) => {
      const mq = window.matchMedia(q);
      const on = () => set(mq.matches);
      on();
      mq.addEventListener("change", on);
      return () => mq.removeEventListener("change", on);
    });
    return () => offs.forEach((off) => off());
  }, []);
  // The big preview first: the thumbnails wait until it is drawn.
  const [previewDrawn, setPreviewDrawn] = useState(false);
  const onPreviewDrawn = useCallback(() => setPreviewDrawn(true), []);
  // Phones: is the big preview scrolled out of sight (under the header)?
  const bigRef = useRef<HTMLDivElement>(null);
  const [bigGone, setBigGone] = useState(false);
  useEffect(() => {
    const el = bigRef.current;
    if (twoCols || !el) {
      setBigGone(false);
      return;
    }
    const io = new IntersectionObserver(
      ([e]) => setBigGone(!!e && !e.isIntersecting),
      // gone once less than its lower third shows below the header
      { rootMargin: "-72px 0px 0px 0px", threshold: 0.3 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [twoCols]);
  const savedKey = serializeAvatar(saved);
  // a newer saved avatar (after saving) becomes the draft's baseline
  const [lastSaved, setLastSaved] = useState(savedKey);
  if (lastSaved !== savedKey) {
    setLastSaved(savedKey);
    setDraft(saved);
    setSel(null);
  }
  const dirty = serializeAvatar(draft) !== savedKey;
  const cat =
    STICKER_CATEGORIES.find((c) => c.id === tab) ?? STICKER_CATEGORIES[0];
  // the tab on screen and the placed stickers first, then the rest
  const thumbOf = useStickerThumbs(
    [...stickerIdsOf(cat), ...draft.stickers.map((s) => s.id)],
    mounted && previewDrawn
  );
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
  const bigSize = large ? 280 : twoCols ? 240 : 220;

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

  const preview = (size: number, testId?: string, onDrawn?: () => void) => (
    <Preview
      config={draft}
      onDrawn={onDrawn}
      onMove={(i, x, y) => patchSticker(i, { x, y })}
      onSelect={setSel}
      selected={sel}
      size={size}
      stickers={mounted}
      testId={testId}
    />
  );
  const actions = (size: "xs" | "sm") => (
    <>
      <DoodleButton
        data-testid="avatar-random"
        onClick={() => {
          setDraft(randomAvatar());
          setSel(null);
        }}
        size={size}
        tone="yellow"
      >
        {c.random}
      </DoodleButton>
      <DoodleButton
        data-testid="avatar-reset"
        disabled={!dirty}
        onClick={() => {
          setDraft(saved);
          setSel(null);
        }}
        size={size}
        tone="ghost"
      >
        {c.reset}
      </DoodleButton>
      <DoodleButton
        data-testid="avatar-save"
        disabled={!dirty && !saving}
        loading={saving}
        onClick={() => void onSave(draft)}
        size={size}
        tone="green"
      >
        {saving ? c.saving : dirty ? c.save : c.saved}
      </DoodleButton>
    </>
  );

  return (
    <div
      className="grid gap-6 md:grid-cols-[minmax(0,250px)_minmax(0,1fr)] md:gap-8 lg:grid-cols-[minmax(0,290px)_minmax(0,1fr)]"
      data-testid="avatar-editor"
    >
      {/* preview + actions */}
      <div className="flex flex-col items-center gap-3 md:sticky md:top-24 md:self-start">
        <div ref={bigRef}>{preview(bigSize, undefined, onPreviewDrawn)}</div>
        <p className="text-center font-hand text-lg text-pencil leading-snug">
          {draft.stickers.length ? c.hintStickers : c.hintEmpty}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {actions("sm")}
        </div>
      </div>

      {/* choices */}
      <div className="min-w-0">
        {/* phones: the preview follows you down the choices */}
        {mounted && !twoCols && (
          <div
            aria-hidden={!bigGone}
            className="sticky top-[calc(4.5rem+env(safe-area-inset-top))] z-30 h-0"
            data-testid="avatar-mini"
            inert={!bigGone}
          >
            <div
              className={cn(
                "absolute inset-x-0 top-0 flex items-center gap-3 rounded-2xl border-[1.5px] border-[#2f2b3a] bg-[#fffdf6] px-3 py-2 shadow-[3px_4px_0_rgba(47,43,58,0.18)] transition duration-200 motion-reduce:transition-none",
                bigGone
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none -translate-y-3 opacity-0"
              )}
            >
              {preview(112, "avatar-preview-mini")}
              <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
                <span className="font-hand text-[17px] text-pencil leading-tight">
                  {c.previewLabel}
                </span>
                <div className="flex flex-wrap gap-1.5">{actions("xs")}</div>
              </div>
            </div>
          </div>
        )}
        <Row title={c.base} note={c.baseCount({ n: AVATAR_BASES.length })}>
          <div className="grid grid-cols-4 gap-1 sm:grid-cols-6">
            {AVATAR_BASES.map((base) => (
              <Choice
                key={base}
                label={names.base(base)}
                onClick={() => set({ base })}
                selected={draft.base === base}
                testId={`base-${base}`}
              >
                <PgAvatar keepPrevious config={look({ base })} size={thumb} />
              </Choice>
            ))}
          </div>
        </Row>

        <Row title={c.expr}>
          <div className="grid grid-cols-6 gap-1">
            {AVATAR_EXPRS.map((expr) => (
              <Choice
                key={expr}
                label={names.expr(expr)}
                onClick={() => set({ expr })}
                selected={draft.expr === expr}
                testId={`expr-${expr}`}
              >
                <PgAvatar
                  keepPrevious
                  config={look({ expr })}
                  size={thumb * 0.8}
                />
              </Choice>
            ))}
          </div>
        </Row>

        <Row title={c.bg}>
          <div className="grid grid-cols-6 gap-1">
            {AVATAR_BGS.map((bg) => (
              <Choice
                key={bg}
                label={names.bg(bg)}
                onClick={() => set({ bg })}
                selected={draft.bg === bg}
                testId={`bg-${bg}`}
              >
                <PgAvatar
                  keepPrevious
                  config={look({ bg })}
                  size={thumb * 0.8}
                />
              </Choice>
            ))}
          </div>
        </Row>

        <Row title={c.color} note={c.colorNote}>
          <div className="grid grid-cols-7 gap-1">
            <Choice
              label={c.original.value}
              onClick={() => set({ color: undefined })}
              selected={!draft.color}
              testId="color-none"
            >
              <PgAvatar
                keepPrevious
                config={look({ color: undefined })}
                size={thumb * 0.7}
              />
            </Choice>
            {AVATAR_COLORS.map((color) => (
              <Choice
                key={color}
                label={names.color(color)}
                onClick={() => set({ color })}
                selected={draft.color === color}
                testId={`color-${color}`}
              >
                <PgAvatar
                  keepPrevious
                  config={look({ color })}
                  size={thumb * 0.7}
                />
              </Choice>
            ))}
          </div>
        </Row>

        <Row
          title={c.stickers}
          note={
            <>
              {c.stickersNote({
                n: draft.stickers.length,
                max: MAX_AVATAR_STICKERS,
              })}
              {full ? c.stickersFull : c.stickersAdd}
            </>
          }
        >
          <div
            aria-label={c.stickerTabs.value}
            className="mb-2 grid grid-cols-3 gap-1.5 pb-1 sm:flex sm:flex-wrap"
            role="tablist"
          >
            {STICKER_CATEGORIES.map((g) => {
              const on = g.id === cat.id;
              return (
                <button
                  aria-selected={on}
                  className="dd-focus relative isolate shrink-0 px-2 py-0.5 font-hand text-lg whitespace-nowrap transition-transform hover:-rotate-2 sm:px-3"
                  data-category={g.id}
                  key={g.id}
                  onClick={() => setTab(g.id)}
                  role="tab"
                  type="button"
                >
                  <RoughBox
                    bg={on ? "#fdeee2" : "#fffdf6"}
                    shape="pill"
                    stroke={on ? "#e0572e" : "#9a93a0"}
                    strokeWidth={on ? 2 : 1.3}
                  />
                  {stickerText.category(g.id)}
                </button>
              );
            })}
          </div>
          <div
            aria-label={stickerText.category(cat.id)}
            className="grid grid-cols-6 gap-1.5 sm:grid-cols-9"
            role="tabpanel"
          >
            {stickerIdsOf(cat).map((id) => (
              <button
                aria-label={stickerText.sticker(id)}
                className="dd-focus relative isolate flex aspect-square items-center justify-center p-1 transition-transform hover:-rotate-3 disabled:cursor-not-allowed disabled:opacity-40"
                data-sticker={id}
                disabled={full}
                key={id}
                onClick={() => addSticker(id)}
                title={stickerText.sticker(id)}
                type="button"
              >
                <RoughBox
                  bg="#fff"
                  radius={10}
                  stroke="#4a4558"
                  strokeWidth={1.2}
                />
                {thumbOf(id) && (
                  <img
                    alt=""
                    className="size-full object-contain"
                    draggable={false}
                    src={thumbOf(id)!}
                  />
                )}
              </button>
            ))}
          </div>

          {draft.stickers.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="font-cute text-[15px] text-pencil">
                {c.placed}
              </span>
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
                  {thumbOf(s.id) && (
                    <img alt="" className="size-6" src={thumbOf(s.id)!} />
                  )}
                  {stickerText.sticker(s.id)}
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
                <span className="mr-1 font-cute text-[15px]">{c.position}</span>
                {SPOTS.map((p) => (
                  <DoodleButton
                    key={p.id}
                    onClick={() => patchSticker(sel, { x: p.x, y: p.y })}
                    size="xs"
                    tone="ghost"
                  >
                    {c.spots[p.id]}
                  </DoodleButton>
                ))}
              </div>
              <div className="grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 font-cute text-[15px]">
                <span>{c.size}</span>
                <DoodleRange
                  aria-label={c.size.value}
                  max={STICKER_SCALE_MAX}
                  min={STICKER_SCALE_MIN}
                  onChange={(v) => patchSticker(sel, { scale: r3(v) })}
                  step={0.05}
                  value={selected.scale}
                />
                <span>{c.rotate}</span>
                <DoodleRange
                  aria-label={c.rotate.value}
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
                <span className="mr-1 font-cute text-[15px]">{c.tint}</span>
                {AVATAR_STICKER_COLORS.map(([col, name]) => (
                  <Swatch
                    color={col ?? "#fffdf6"}
                    key={col ?? "own"}
                    label={stickerText.color(name)}
                    onClick={() => patchSticker(sel, { color: col })}
                    selected={selected.color === col}
                  >
                    {col === undefined ? (
                      <span className="text-ink">{c.originalMark}</span>
                    ) : null}
                  </Swatch>
                ))}
              </div>
              <DoodleButton
                onClick={() => removeSticker(sel)}
                size="xs"
                tone="pink"
              >
                {c.remove}
              </DoodleButton>
            </div>
          )}
        </Row>
      </div>
    </div>
  );
}

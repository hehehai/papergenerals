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
import { useIntlayer } from "react-intlayer";
import {
  DoodleButton,
  DoodleRange,
  DoodleSegmented,
  RoughBox,
  Swatch,
} from "@/components/doodle";
import { INK } from "@/game/art";
import {
  STICKER_CATEGORIES,
  STICKER_COLORS,
  stickerCategoryOf,
  stickerIdsOf,
} from "@/game/stickers";
import { useStickerThumbs } from "@/game/stickers/use-sticker-thumbs";
import { useStickerText } from "@/game/stickers/sticker-text";
import { seasonalThemes, withSeasonalFirst } from "@/game/stickers/holidays";
import { DECOR_THEMES, type DecorTheme } from "@/game/stickers/themes";
import { CaptureIcon } from "./workshop-ui";

function Section({
  title,
  note,
  children,
}: {
  title: ReactNode;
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
  const { decor: c, colors } = useIntlayer("workshop");
  const text = useStickerText();
  const idleLabels: Record<IdleAnim, [string, string]> = {
    breathe: [c.idleAnims.breathe.value, c.idleAnims.breatheHint.value],
    sway: [c.idleAnims.sway.value, c.idleAnims.swayHint.value],
    bounce: [c.idleAnims.bounce.value, c.idleAnims.bounceHint.value],
    still: [c.idleAnims.still.value, c.idleAnims.stillHint.value],
  };
  const captureLabels: Record<CaptureAnim, [string, string]> = {
    scribble: [
      c.captureAnims.scribble.value,
      c.captureAnims.scribbleHint.value,
    ],
    crumple: [c.captureAnims.crumple.value, c.captureAnims.crumpleHint.value],
    eraser: [c.captureAnims.eraser.value, c.captureAnims.eraserHint.value],
  };
  // selecting a sticker on the canvas shows its tab
  const selTab = sel ? stickerCategoryOf(sel.id).id : null;
  const [lastSel, setLastSel] = useState<string | null>(null);
  if (selTab !== lastSel) {
    setLastSel(selTab);
    if (selTab) setTab(selTab);
  }
  const cat =
    STICKER_CATEGORIES.find((c) => c.id === tab) ?? STICKER_CATEGORIES[0];
  const ids = stickerIdsOf(cat);
  const thumbOf = useStickerThumbs(ids);
  // 应节: a holiday near today puts its theme first, with a badge (the
  // workshop renders on the client only, so `new Date()` is the device's).
  const [seasonal] = useState(() => seasonalThemes());
  const themes = withSeasonalFirst(DECOR_THEMES, seasonal);
  return (
    <>
      <Section title={c.themes} note={c.themesNote}>
        <div
          className="flex flex-wrap gap-2 pt-2.5 pb-1"
          data-testid="decor-themes"
        >
          {themes.map((t) => (
            <button
              key={t.id}
              type="button"
              data-theme={t.id}
              data-seasonal={seasonal.includes(t.id) || undefined}
              title={seasonal.includes(t.id) ? c.inSeason.value : undefined}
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
              {text.theme(t.id)}
              {seasonal.includes(t.id) && (
                <span className="absolute -top-2.5 -right-2 rotate-6 rounded-full border border-[#c92a2a] bg-[#fff0f0] px-1.5 font-hand text-sm leading-5 text-[#c92a2a] shadow-sm">
                  {c.inSeason}
                </span>
              )}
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
            {c.clearThemes}
          </button>
        </div>
      </Section>

      <Section
        title={c.stickers}
        note={c.stickersNote({ n: stickers.length, max: MAX_STICKERS })}
      >
        <div
          className="mb-2 grid grid-cols-3 gap-1.5 pb-1 sm:flex sm:flex-wrap"
          role="tablist"
          aria-label={c.stickerTabs.value}
          data-testid="sticker-tabs"
        >
          {STICKER_CATEGORIES.map((g) => {
            const on = g.id === cat.id;
            return (
              <button
                key={g.id}
                type="button"
                role="tab"
                aria-selected={on}
                data-category={g.id}
                onClick={() => setTab(g.id)}
                className="dd-focus relative isolate shrink-0 px-2 py-0.5 font-hand text-lg whitespace-nowrap transition-transform hover:-rotate-2 sm:px-3"
              >
                <RoughBox
                  shape="pill"
                  bg={on ? "#fdeee2" : "#fffdf6"}
                  stroke={on ? "#e0572e" : "#9a93a0"}
                  strokeWidth={on ? 2 : 1.3}
                />
                {text.category(g.id)}
                <small className="ml-1 font-cute text-xs text-faint">
                  {stickerIdsOf(g).length}
                </small>
              </button>
            );
          })}
        </div>
        <div
          className="grid grid-cols-5 gap-2 sm:grid-cols-8"
          role="tabpanel"
          aria-label={text.category(cat.id)}
        >
          {ids.map((id) => {
            const thumb = thumbOf(id);
            const on = armed === id;
            return (
              <button
                key={id}
                type="button"
                title={text.sticker(id)}
                aria-label={text.sticker(id)}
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
                {thumb && (
                  <img
                    src={thumb}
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
        title={c.color}
        note={
          sel ? c.colorSelected({ sticker: text.sticker(sel.id) }) : c.colorHint
        }
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {STICKER_COLORS.map(([col, name]) => (
            <Swatch
              key={col ?? "own"}
              label={text.color(name)}
              disabled={!sel}
              selected={!!sel && sel.color === col}
              onClick={() => onPatch({ color: col })}
              color={
                col === undefined
                  ? "#fffdf6"
                  : col === "auto"
                    ? `linear-gradient(90deg, ${INK.r} 50%, ${INK.b} 50%)`
                    : col
              }
            >
              {col === undefined ? (
                <span className="text-ink">{colors.originalMark}</span>
              ) : col === "auto" ? (
                colors.autoMark
              ) : null}
            </Swatch>
          ))}
        </div>
        {sel && (
          <div className="mt-2 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1 text-base">
            <span>{c.size}</span>
            <DoodleRange
              aria-label={c.size.value}
              min={STICKER_SCALE_MIN}
              max={STICKER_SCALE_MAX}
              step={0.05}
              value={sel.scale}
              onChange={(v) => onPatch({ scale: v })}
            />
            <span>{c.rotate}</span>
            <DoodleRange
              aria-label={c.rotate.value}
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
              {c.remove}
            </DoodleButton>
          )}
          {stickers.length > 0 && (
            <DoodleButton size="xs" tone="ghost" onClick={onClear}>
              {c.clear}
            </DoodleButton>
          )}
        </div>
      </Section>

      <Section title={c.idle} note={c.idleNote}>
        <DoodleSegmented
          aria-label={c.idle.value}
          tone="red"
          value={idle}
          onValueChange={onIdle}
          options={IDLE_ANIMS.map((a) => ({
            value: a,
            label: <span title={idleLabels[a][1]}>{idleLabels[a][0]}</span>,
          }))}
        />
      </Section>

      <Section title={c.capture} note={c.captureNote}>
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
                title={captureLabels[a][1]}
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
                  {captureLabels[a][0]}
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
          {c.previewCapture}
        </DoodleButton>
        <DoodleButton size="sm" tone="green" onClick={onSave}>
          {c.save}
        </DoodleButton>
      </div>
    </>
  );
}

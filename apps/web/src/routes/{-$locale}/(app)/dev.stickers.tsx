import { EMOTE_GROUPS, EMOTE_IDS, type EmoteId } from "@papergenerals/game";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { getIntlayer } from "intlayer";
import { useEffect, useRef, useState } from "react";
import { DoodleCard, Underline } from "@/components/doodle";
import { EmoteSprite } from "@/components/features/game/emotes/emote-sprite";
import { audio } from "@/game/audio";
import { EMOTE_FRAMES } from "@/game/emotes/kit";
import { emoteCanvas, emoteSheet } from "@/game/emotes/render";
import { EMOTE_CELL } from "@/game/emotes/sheet";

/**
 * Unlisted preview of the 30 emotes (贴图表情, game/emotes/): every emote
 * drawn live at chat size (64 px) and small (32 px, the audience bench),
 * with its Chinese and English names. `?sheet=1` shows only the overview
 * grid (docs/screenshots/stickers/overview.jpg); scripts/emotes.mjs reads
 * `window.__emoteSheet()` here to write the WebP sprite sheet.
 */
export const Route = createFileRoute("/{-$locale}/(app)/dev/stickers")({
  // Internal preview page: only available in development builds.
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound();
  },
  validateSearch: (s: Record<string, unknown>) => ({
    sheet: s.sheet === 1 || s.sheet === "1" ? 1 : undefined,
    /** Only the animated sprite grid (the animation preview recording). */
    anim: s.anim === 1 || s.anim === "1" ? 1 : undefined,
    /** Overview: this flipbook frame (0–2). */
    frame:
      typeof s.frame === "number" || typeof s.frame === "string"
        ? Number(s.frame) % 3
        : undefined,
  }),
  head: () => ({
    meta: [
      { title: "贴图预览 · 纸上谈兵" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: StickersPreview,
});

declare global {
  interface Window {
    /** The sprite sheet as a WebP data URL (scripts/emotes.mjs). */
    __emoteSheet?: (frame?: number, quality?: number) => string;
  }
}

/** A live-drawn emote; `anim`: cycle its flipbook frames. */
function EmoteImg({
  id,
  px,
  frame = 0,
  anim = false,
}: {
  id: EmoteId;
  px: number;
  frame?: number;
  anim?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [f, setF] = useState(frame);
  useEffect(() => {
    if (!anim) return;
    const t = setInterval(() => setF((v) => (v + 1) % EMOTE_FRAMES), 150);
    return () => clearInterval(t);
  }, [anim]);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(emoteCanvas(id, EMOTE_CELL, f), 0, 0, cv.width, cv.height);
  }, [id, f]);
  return (
    <canvas
      ref={ref}
      width={px * 2}
      height={px * 2}
      style={{ width: px, height: px }}
      data-emote={id}
      aria-hidden="true"
    />
  );
}

const zh = getIntlayer("emotes", "zh");
const en = getIntlayer("emotes", "en");
type Names = { names: object; groups: object };
const nameOf = (d: Names, id: EmoteId) =>
  (d.names as Record<string, string>)[id] ?? id;

/** The overview's captions: a full CJK font (the page's fonts are subsets). */
const CJK = '"Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", sans-serif';

function Overview({ frame = 0 }: { frame?: number }) {
  return (
    <div
      data-testid="emote-overview"
      className="grid w-[960px] grid-cols-6 gap-x-2 gap-y-4 rounded-xl bg-[#fbf7ec] p-6"
    >
      {EMOTE_IDS.map((id, i) => (
        <figure key={id} className="flex flex-col items-center">
          <EmoteImg frame={frame} id={id} px={128} />
          <figcaption className="mt-1 text-center leading-tight">
            <span className="text-xl" style={{ fontFamily: CJK }}>
              {i + 1}. {nameOf(zh, id)}
            </span>
            <br />
            <span className="text-base text-ink-soft">{nameOf(en, id)}</span>
            <br />
            <code className="text-xs text-faint">{id}</code>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/** Every emote from the real sprite sheets, moving (tap: its sound). */
function AnimGrid({ size = 96 }: { size?: number }) {
  return (
    <div
      className="grid w-[960px] grid-cols-6 gap-x-2 gap-y-3 rounded-xl bg-[#fbf7ec] p-6"
      data-testid="emote-anim"
    >
      {EMOTE_IDS.map((id) => (
        <button
          className="flex flex-col items-center"
          key={id}
          onClick={() => audio.emote(id, { preview: true })}
          type="button"
        >
          <EmoteSprite id={id} label={nameOf(zh, id)} size={size} />
          <span className="mt-1 text-lg" style={{ fontFamily: CJK }}>
            {nameOf(zh, id)}
          </span>
          <span className="text-sm text-ink-soft">{nameOf(en, id)}</span>
        </button>
      ))}
    </div>
  );
}

function StickersPreview() {
  const { sheet, frame, anim } = Route.useSearch();
  useEffect(() => {
    window.__emoteSheet = (frame = 0, quality = 0.82) =>
      emoteSheet(frame).toDataURL("image/webp", quality);
    return () => {
      delete window.__emoteSheet;
    };
  }, []);
  if (anim)
    return (
      <main className="fixed inset-0 z-[100] flex items-start justify-center overflow-auto bg-[#f4efe3] p-6">
        <AnimGrid />
      </main>
    );
  if (sheet)
    return (
      <main className="fixed inset-0 z-[100] flex items-start justify-center overflow-auto bg-[#f4efe3] p-6">
        <Overview frame={frame} />
      </main>
    );
  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <header>
        <h1 className="font-brush text-5xl">贴图预览</h1>
        <p className="mt-2 font-hand text-xl text-ink-soft">
          开发用 · docs/方案-观战.md §4 · ?sheet=1 只看总览 · 精灵图：pnpm
          --filter web emotes
        </p>
      </header>
      <section className="space-y-3">
        <h2 className="font-hand text-4xl">
          <Underline color="#4357b8">动画（精灵图）· 点一下听音效</Underline>
        </h2>
        <AnimGrid size={64} />
        <div className="flex flex-wrap items-end gap-3">
          {EMOTE_IDS.slice(0, 10).map((id) => (
            <EmoteSprite id={id} key={id} play="once" size={64} />
          ))}
          <span className="font-hand text-lg text-faint">
            ← 聊天里：播一次就停
          </span>
        </div>
      </section>
      {EMOTE_GROUPS.map((g) => (
        <section key={g.id} className="space-y-3">
          <h2 className="font-hand text-4xl">
            <Underline color="#4357b8">
              {(zh.groups as Record<string, string>)[g.id]} ·{" "}
              {(en.groups as Record<string, string>)[g.id]}
            </Underline>
          </h2>
          <DoodleCard className="grid grid-cols-2 gap-4 p-4 sm:grid-cols-4 lg:grid-cols-5">
            {EMOTE_IDS.slice(g.from, g.to + 1).map((id) => (
              <figure key={id} className="flex flex-col items-center gap-1">
                <div className="flex items-end gap-2">
                  <EmoteImg anim id={id} px={128} />
                  <EmoteImg anim id={id} px={64} />
                  <EmoteImg anim id={id} px={32} />
                </div>
                <figcaption className="text-center leading-tight">
                  <span className="font-hand text-2xl">{nameOf(zh, id)}</span>{" "}
                  <span className="text-ink-soft">{nameOf(en, id)}</span>
                  <br />
                  <code className="text-xs text-faint">{id}</code>
                </figcaption>
              </figure>
            ))}
          </DoodleCard>
        </section>
      ))}
    </main>
  );
}

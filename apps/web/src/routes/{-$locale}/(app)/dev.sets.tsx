import {
  type BuiltinArtId,
  builtinDesign,
  SET_PIECE_TYPES,
  type PieceDesign,
  type SetPieceType,
  SAMPLE_SET,
  type Side,
  type StickerId,
} from "@papergenerals/game";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { DoodleCard, DoodleSegmented, Underline } from "@/components/doodle";
import { PieceCharacter } from "@/components/features/game/common/piece-character";
import { PieceThumb } from "@/components/features/game/workshop/piece-thumb";
import { loadGameFonts, sideColor } from "@/game/art";
import { slotChar } from "@/game/piece-names";
import { CHARACTER_SET_IDS, CHARACTER_SETS } from "@/game/sets";
import { usePieceSetText } from "@/game/sets/set-text";
import { useCharacterSets } from "@/game/sets/use-sets";
import { useStickerText } from "@/game/stickers/sticker-text";
import {
  STICKER_CATEGORIES,
  STICKERS,
  stickerCanvases,
  stickerIdsOf,
} from "@/game/stickers";
import { applyTheme, DECOR_THEMES } from "@/game/stickers/themes";

/**
 * Unlisted preview of every built-in character set (14 characters, both
 * sides, at workshop and at board size), every sticker by category and every
 * 一键装扮 theme — for set / sticker authors (docs/套装与贴纸开发.md).
 * `?set=ocean` shows one set only, `?only=sets|queens|stickers|themes` one
 * section (queens: every set's 后 next to its king, both sides).
 */
export const Route = createFileRoute("/{-$locale}/(app)/dev/sets")({
  // Internal preview page: only available in development builds.
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw notFound();
  },
  validateSearch: (s: Record<string, unknown>) => ({
    set: typeof s.set === "string" ? s.set : undefined,
    only: typeof s.only === "string" ? s.only : undefined,
  }),
  head: () => ({
    meta: [
      { title: "套装与贴纸预览 · 纸上谈兵" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: SetsPreview,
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

function SetSheet({ id }: { id: BuiltinArtId }) {
  const entry = CHARACTER_SETS[id];
  const def = useCharacterSets([id])[id];
  const names = usePieceSetText();
  return (
    <DoodleCard className="p-4 sm:p-6" data-testid={`set-${id}`}>
      <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <h3 className="font-hand text-4xl">{names.setName(id)}</h3>
        <span className="text-lg text-pencil">{names.setHint(id)}</span>
        <span className="text-base text-faint">
          {names.category(entry.category)} · id「{id}」{def ? "" : " · 加载中…"}
        </span>
      </div>
      {(["r", "b"] as Side[]).map((side) => (
        <div
          key={side}
          className="mt-3 grid grid-cols-4 gap-x-2 gap-y-3 sm:grid-cols-8"
        >
          {SET_PIECE_TYPES.map((t) => (
            <figure key={t} className="flex flex-col items-center">
              <PieceCharacter type={t} side={side} size={112} set={id} />
              <figcaption className="text-center text-sm leading-tight">
                <b
                  className="font-brush text-xl font-normal"
                  style={{ color: sideColor(side) }}
                >
                  {slotChar(t, side)}
                </b>{" "}
                {names.character(id, t)}
              </figcaption>
            </figure>
          ))}
        </div>
      ))}
      <p className="mt-4 font-hand text-xl text-ink-soft">
        小尺寸（手机棋盘上大约这么大 · 看看还认不认得出）
      </p>
      <div className="mt-1 flex flex-wrap items-end gap-1 rounded-lg bg-[#efe3c8] p-2">
        {(["r", "b"] as Side[]).flatMap((side) =>
          SET_PIECE_TYPES.map((t) => (
            <PieceCharacter
              key={side + t}
              type={t}
              side={side}
              size={40}
              set={id}
            />
          ))
        )}
      </div>
      {def?.sounds && (
        <p className="mt-2 text-sm text-faint">
          建议声音：
          {Object.entries(def.sounds)
            .map(([t, v]) => `${slotChar(t as SetPieceType, "r")}=${v}`)
            .join(" · ")}
        </p>
      )}
    </DoodleCard>
  );
}

/** A set's queen (后) on both sides, between its kings, big and small. */
function QueenCard({ id }: { id: BuiltinArtId }) {
  useCharacterSets([id]);
  const names = usePieceSetText();
  return (
    <DoodleCard className="p-3" data-queen={id}>
      <h3 className="font-hand text-2xl">
        {names.setName(id)} ·{" "}
        <span className="text-ink-soft">{names.character(id, "Q")}</span>
      </h3>
      <div className="flex items-end justify-center gap-1">
        <PieceCharacter type="K" side="r" size={76} set={id} />
        <PieceCharacter type="Q" side="r" size={150} set={id} />
        <PieceCharacter type="Q" side="b" size={150} set={id} />
        <PieceCharacter type="K" side="b" size={76} set={id} />
      </div>
      <div className="mt-2 flex justify-center gap-0.5 rounded-lg bg-[#efe3c8] p-1">
        {(["r", "b"] as Side[]).flatMap((side) =>
          (["K", "Q", "N", "P"] as const).map((t) => (
            <PieceCharacter
              key={side + t}
              type={t}
              side={side}
              size={40}
              set={id}
            />
          ))
        )}
      </div>
    </DoodleCard>
  );
}

/** One sticker tint, drawn on mount (stickers are browser-only canvases). */
function StickerImg({
  id,
  color,
  px,
}: {
  id: StickerId;
  color: string;
  px: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d")!;
    ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.drawImage(stickerCanvases(id, color).front, 0, 0, cv.width, cv.height);
  }, [id, color]);
  return (
    <canvas
      ref={ref}
      width={px * 2}
      height={px * 2}
      style={{ width: px, height: px }}
      aria-hidden="true"
    />
  );
}

function StickerCell({ id }: { id: StickerId }) {
  return (
    <figure className="flex flex-col items-center" data-sticker={id}>
      <div className="flex items-end">
        <StickerImg id={id} color={STICKERS[id].color} px={80} />
        <StickerImg id={id} color={sideColor("r")} px={48} />
        <StickerImg id={id} color={sideColor("b")} px={48} />
      </div>
      <figcaption className="text-sm">
        {useStickerText().sticker(id)} <span className="text-faint">{id}</span>
      </figcaption>
    </figure>
  );
}

/** Where the 一键装扮 preview puts the themes. */
type ThemeBase = BuiltinArtId | "lines" | "classic";

function ThemeRow({
  theme,
  set,
  side,
}: {
  theme: (typeof DECOR_THEMES)[number];
  set: ThemeBase;
  side: Side;
}) {
  // the theme on all 7 characters of a set (anchors need the set loaded),
  // or on 线条套装 / 经典棋子
  const art = set === "lines" || set === "classic" ? null : set;
  const def = useCharacterSets(art ? [art] : [])[art ?? "forest"];
  const designs = SET_PIECE_TYPES.map((t): PieceDesign | null => {
    const d = art
      ? builtinDesign(art)
      : set === "lines"
        ? (SAMPLE_SET.pieces[t] ?? null)
        : null;
    if (art && !def) return d;
    const stickers = applyTheme(theme, t, d);
    return d
      ? { ...d, decor: { stickers } }
      : { v: 1, style: "wire", strokes: [], decor: { stickers } };
  });
  return (
    <div className="flex flex-wrap items-center gap-2" data-theme={theme.id}>
      <span className="w-24 font-hand text-2xl">
        {theme.emoji} {useStickerText().theme(theme.id)}
      </span>
      {SET_PIECE_TYPES.map((t, i) => (
        <PieceThumb
          key={t}
          design={designs[i] ?? null}
          side={side}
          type={t}
          ready
          className="size-24"
        />
      ))}
    </div>
  );
}

function SetsPreview() {
  const setText = usePieceSetText();
  const stickerText = useStickerText();
  const { set, only } = Route.useSearch();
  const [themeSet, setThemeSet] = useState<ThemeBase>("forest");
  const [side, setSide] = useState<Side>("r");
  const [, setFonts] = useState(false);
  useEffect(() => {
    void loadGameFonts().then(() => setFonts(true));
  }, []);
  const ids = CHARACTER_SET_IDS.filter((id) => !set || id === set);
  const show = (s: string) => !only || only === s;
  return (
    <div className="relative mx-auto max-w-6xl space-y-14 px-4 py-10 md:px-8">
      <header>
        <h1 className="font-brush text-5xl md:text-6xl">套装与贴纸预览</h1>
        <p className="mt-2 font-hand text-2xl text-pencil">
          开发用 · docs/套装与贴纸开发.md · ?set=ocean 只看一套 ·
          ?only=sets|stickers|themes
        </p>
      </header>

      {show("sets") && (
        <Section
          title="角色套装"
          note={`${CHARACTER_SET_IDS.length} 套 · 每套 8 个角色（含国际象棋的后）× 红 / 黑两方`}
        >
          <div className="space-y-6">
            {ids.map((id) => (
              <SetSheet key={id} id={id} />
            ))}
          </div>
        </Section>
      )}

      {show("queens") && (
        <Section
          title="后（国际象棋）"
          note="每套的后 · 旁边是同套的王 · 红 / 蓝两方"
        >
          <div className="grid gap-4 md:grid-cols-2" data-testid="queens">
            {ids.map((id) => (
              <QueenCard key={id} id={id} />
            ))}
          </div>
        </Section>
      )}

      {show("stickers") && (
        <Section
          title="贴纸"
          note={`${Object.keys(STICKERS).length} 张 · 原色 / 红方阵营色 / 黑方阵营色`}
        >
          <div className="space-y-6">
            {STICKER_CATEGORIES.map((c) => (
              <DoodleCard
                key={c.id}
                className="p-4"
                data-testid={`stickers-${c.id}`}
              >
                <h3 className="font-hand text-3xl">
                  {stickerText.category(c.id)}{" "}
                  <small className="text-lg text-faint">{c.id}</small>
                </h3>
                <div className="mt-2 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {stickerIdsOf(c).map((id) => (
                    <StickerCell key={id} id={id} />
                  ))}
                </div>
              </DoodleCard>
            ))}
          </div>
        </Section>
      )}

      {show("themes") && (
        <Section title="一键装扮" note="主题贴在一整套角色上的样子">
          <div className="flex flex-wrap items-center gap-3">
            <DoodleSegmented
              aria-label="在哪套上预览"
              size="sm"
              value={themeSet}
              onValueChange={setThemeSet}
              options={[
                ...CHARACTER_SET_IDS.map((id) => ({
                  value: id as ThemeBase,
                  label: setText.setName(id),
                })),
                { value: "lines", label: "线条" },
                { value: "classic", label: "经典" },
              ]}
            />
            <DoodleSegmented
              aria-label="阵营"
              size="sm"
              tone={side === "r" ? "red" : "blue"}
              value={side}
              onValueChange={setSide}
              options={[
                { value: "r", label: "红方" },
                { value: "b", label: "黑方" },
              ]}
            />
          </div>
          <DoodleCard className="space-y-3 p-4" data-testid="themes">
            {DECOR_THEMES.map((t) => (
              <ThemeRow key={t.id} theme={t} set={themeSet} side={side} />
            ))}
          </DoodleCard>
        </Section>
      )}
    </div>
  );
}

/**
 * 我的套装 card of the workshop's 装饰 & 套装 tab (mockup 05): progress line,
 * the piece tiles of the workshop's game (xiangqi 7, chess 6 — the 5 shared
 * ones are the same designs) with their status and 角色 / 自绘 / AI switch,
 * the built-in set picker and the black-side preview row.
 */
import {
  type BuiltinArtId,
  builtinArtOf,
  type PieceSetDesigns,
  type PieceSounds,
  type SetPieceType,
  setPieceTypesOf,
  type Side,
  stickersOf,
} from "@papergenerals/game";
import { useIntlayer } from "react-intlayer";
import {
  DoodleBadge,
  DoodleCard,
  DoodleProgress,
  StickyNote,
} from "@/components/doodle";
import { sideColor } from "@/game/art";
import { useGameVariant } from "@/game/game-variant";
import { slotChar } from "@/game/piece-names";
import { usePieceSetText } from "@/game/sets/set-text";
import { cn } from "@/lib/utils";
import { SlotMark } from "../common/slot-mark";
import {
  type PieceStatus,
  pieceStatusOf,
  useDrawnLabel,
  useSlotName,
} from "./piece-labels";
import {
  type PieceSourcePick,
  PieceSourceToggle,
  SetGallery,
} from "./piece-set-picker";
import { PieceThumb } from "./piece-thumb";

const STATUS_TONE: Record<
  PieceStatus,
  "green" | "purple" | "yellow" | "ghost"
> = { drawn: "green", ai: "purple", builtin: "yellow", classic: "ghost" };

export interface SetCardProps {
  designs: PieceSetDesigns;
  type: SetPieceType;
  side: Side;
  ready: boolean;
  signedIn: boolean;
  /** AI pictures set aside this session, per piece. */
  hasAiStash: (t: SetPieceType) => boolean;
  onSelect: (t: SetPieceType) => void;
  /** 「+ 去绘制」 on an empty tile. */
  onDraw: (t: SetPieceType) => void;
  onPickSource: (t: SetPieceType, source: PieceSourcePick) => void;
  /** Show a character set's character on piece `t` (mix & match). */
  onPickCharacter: (t: SetPieceType, id: BuiltinArtId) => void;
  onPickSet: (pieces: PieceSetDesigns["pieces"], sounds?: PieceSounds) => void;
}

export function SetCard({
  designs,
  type,
  side,
  ready,
  signedIn,
  hasAiStash,
  onSelect,
  onDraw,
  onPickSource,
  onPickCharacter,
  onPickSet,
}: SetCardProps) {
  const { setCard: c } = useIntlayer("workshop");
  const names = usePieceSetText();
  const drawnLabel = useDrawnLabel();
  const pieceLabel = useSlotName();
  const variant = useGameVariant();
  const chess = variant === "chess";
  const shogi = variant === "shogi";
  const slots = setPieceTypesOf(variant);
  const badges: Record<PieceStatus, string> = {
    drawn: c.status.drawn.value,
    ai: c.status.ai.value,
    builtin: c.status.builtin.value,
    classic: c.status.classic.value,
  };
  const status = slots.map((t) => pieceStatusOf(designs.pieces[t] ?? null));
  const count = (s: PieceStatus) => status.filter((x) => x === s).length;
  const own = count("drawn") + count("ai");
  const builtin = count("builtin");
  const classic = count("classic");

  return (
    <DoodleCard className="p-4 sm:p-6" data-testid="set-card">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="font-hand text-4xl">{c.title}</h2>
        <p className="text-lg" data-testid="set-progress">
          {c.done} <b className="font-normal text-crayon-green-text">{own}</b>
          {builtin > 0 && c.builtinCount({ n: builtin })}
          {c.emptyCount({ n: classic })}
        </p>
      </div>
      <DoodleProgress
        className="mt-2"
        value={own}
        max={slots.length}
        bonus={builtin}
        bonusColor="#f0c040"
        color="#7fae5a"
        height={20}
        label={c.progress({ n: own, total: slots.length }).value}
      />

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {slots.map((t, i) => {
          const d = designs.pieces[t] ?? null;
          const st = status[i]!;
          const selected = t === type;
          const n = stickersOf(d).length;
          const badge = badges[st];
          const tone = STATUS_TONE[st];
          const art = builtinArtOf(d);
          const sub =
            st === "builtin" && art
              ? names.character(art.id, t)
              : st === "ai"
                ? c.aiPaper.value
                : st === "drawn"
                  ? drawnLabel(d)
                  : c.classic.value;
          return (
            <DoodleCard
              key={t}
              tone={selected ? "red" : st === "classic" ? "ghost" : "white"}
              strokeWidth={selected ? 3 : 1.6}
              shadow={false}
              className="flex flex-col items-center px-1.5 pt-2 pb-2"
              data-piece-tile={t}
              data-selected={selected ? "" : undefined}
            >
              <button
                type="button"
                onClick={() => onSelect(t)}
                aria-pressed={selected}
                aria-label={`${pieceLabel(t)} · ${sub}`}
                title={art ? `${names.setName(art.id)} · ${sub}` : undefined}
                className="dd-focus relative flex w-full flex-col items-center rounded-lg"
              >
                <PieceThumb
                  design={d}
                  side={side}
                  type={t}
                  ready={ready}
                  faint={st === "classic" && !n}
                  className="mt-3 size-24 sm:size-[104px]"
                />
                <span className="mt-0.5 text-base whitespace-nowrap">
                  <SlotMark
                    type={t}
                    side={side}
                    className="text-xl"
                    style={{
                      color: st === "classic" ? "#9a93a0" : sideColor(side),
                    }}
                  />
                  {" · "}
                  <span className={st === "classic" ? "text-faint" : ""}>
                    {sub}
                  </span>
                </span>
                {n > 0 && (
                  <span className="font-hand text-base leading-4 text-faint">
                    {c.stickers(n)}
                  </span>
                )}
              </button>
              <span className="pointer-events-none absolute top-1.5 right-1.5">
                <DoodleBadge
                  tone={tone}
                  rotate={-2}
                  className="!text-[13px] !leading-4"
                >
                  <span data-testid={st === "ai" ? "ai-badge" : undefined}>
                    {badge}
                  </span>
                </DoodleBadge>
              </span>
              {st === "classic" && !n && (
                <button
                  type="button"
                  onClick={() => onDraw(t)}
                  className="dd-focus absolute top-[38%] left-1/2 -translate-x-1/2 rounded-lg bg-paper-white/90 px-2 font-hand text-2xl whitespace-nowrap text-crayon-blue hover:-rotate-2"
                  data-testid="go-draw"
                >
                  {c.goDraw}
                </button>
              )}
              <PieceSourceToggle
                design={d}
                type={t}
                side={side}
                hasAi={hasAiStash(t)}
                onPick={(v) => onPickSource(t, v)}
                onPickCharacter={(id) => onPickCharacter(t, id)}
              />
            </DoodleCard>
          );
        })}
        <StickyNote
          rotate={-3}
          className="col-span-2 self-center text-base leading-snug sm:col-span-1"
        >
          {shogi ? c.tipShogi : chess ? c.tipChess : c.tip}
          {!signedIn && c.tipSignIn}
        </StickyNote>
      </div>

      <div className="mt-5">
        <SetGallery designs={designs} onPick={onPickSet} />
      </div>

      <div
        className="mt-4 flex items-center gap-3 overflow-x-auto pb-1"
        data-testid="black-row"
      >
        <span className="shrink-0 font-hand text-xl text-ink-soft">
          {c.blackRow}
        </span>
        {slots.map((t) => {
          const d = designs.pieces[t] ?? null;
          const name = chess || shogi ? pieceLabel(t) : slotChar(t, "b");
          return (
            <button
              key={t}
              type="button"
              title={name}
              aria-label={c.blackPiece({ piece: name }).value}
              onClick={() => onSelect(t)}
              className={cn(
                "dd-focus shrink-0 rounded-lg transition-transform hover:-rotate-3",
                t === type && "bg-crayon-blue-light"
              )}
            >
              <PieceThumb
                design={d}
                side="b"
                type={t}
                ready={ready}
                faint={pieceStatusOf(d) === "classic" && !stickersOf(d).length}
                className="size-12 sm:size-14"
              />
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-[15px] text-pencil">
        {shogi ? c.footer1Shogi : chess ? c.footer1Chess : c.footer1}{" "}
        <span className="text-crayon-red-line">{c.vermilion}</span> /{" "}
        <span className="text-crayon-blue-line">{c.indigo}</span>
        {shogi ? c.footer2Shogi : chess ? c.footer2Chess : c.footer2}
      </p>
    </DoodleCard>
  );
}

/** The player cards of the HUD: avatar, name, side, clock, captured pieces. */
import type {
  AvatarConfig,
  ChessPieceType,
  PieceType,
  Side,
} from "@papergenerals/game";
import type { ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleCard, PgAvatar } from "@/components/doodle";
import { useClockTick } from "@/game/audio";
import { formatClock } from "@/game/clock";
import { useGameVariant, usePieceLabel } from "@/game/game-variant";
import { useGameWords } from "@/game/game-words";
import { cn } from "@/lib/utils";
import { ChessGlyphIcon } from "../common/chess-glyph-icon";
import { SIDE_INK } from "./layout";
import { useCountdown } from "./use-countdown";

// ---------------------------------------------------------------- avatars

/** A player's 手绘组合头像 (saved one, else the fixed one of `seed`). */
export function PlayerAvatar({
  avatar,
  seed,
  name,
  size = 54,
}: {
  avatar?: AvatarConfig | null;
  seed?: string | null;
  name?: string;
  size?: number;
}) {
  return <PgAvatar config={avatar} name={name} seed={seed} size={size} />;
}

/** Small round token with a piece's character (吃子 chips). */
export function PieceToken({
  type,
  side,
  size = 22,
}: {
  type: PieceType;
  side: Side;
  size?: number;
}) {
  const words = useGameWords();
  const label = usePieceLabel()(side, type);
  const chess = useGameVariant() === "chess";
  return (
    <span
      className="inline-grid shrink-0 place-items-center rounded-full font-cute leading-none"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.62),
        color: SIDE_INK[side],
        background: side === "r" ? "#fff3e8" : "#eef0fb",
        border: `1.5px solid ${SIDE_INK[side]}`,
      }}
      title={chess ? words.piece(type) : `${label} · ${words.piece(type)}`}
    >
      {chess ? (
        <ChessGlyphIcon
          className="size-[82%]"
          side={side}
          type={type as ChessPieceType}
        />
      ) : (
        label
      )}
    </span>
  );
}

// ---------------------------------------------------------------- player card

export interface PlayerHudProps {
  side: Side;
  name: string;
  you?: boolean;
  /** 手绘组合头像 (e.g. from PlayerInfo, or the robot's). */
  avatar?: AvatarConfig | null;
  /** Fixed avatar when `avatar` is missing (player id). */
  avatarSeed?: string | null;
  /** After 红方 ·  — e.g. 「墨客 · 1602」 or 「游客」. */
  meta?: ReactNode;
  clock: number | null;
  /** Clock source while its active turn is running. */
  clockBase?: number;
  clockStartedAt?: number | null;
  clockOffset?: number;
  active: boolean;
  /** Pieces this player has captured. */
  captured: PieceType[];
  /** Right side of the second row (思考中… / 离线…). */
  status?: ReactNode;
  compact?: boolean;
  className?: string;
}

export function PlayerHud({
  side,
  name,
  you,
  avatar,
  avatarSeed,
  meta,
  clock,
  clockBase,
  clockStartedAt,
  clockOffset = 0,
  active,
  captured,
  status,
  compact,
  className,
}: PlayerHudProps) {
  const foe: Side = side === "r" ? "b" : "r";
  const { player: c } = useIntlayer("game-hud");
  const words = useGameWords();
  return (
    <DoodleCard
      className={cn(
        "pointer-events-auto transition-transform",
        compact ? "px-2.5 py-1.5" : "px-3 pt-2.5 pb-2",
        active && "scale-[1.02]",
        className
      )}
      data-active={active ? "" : undefined}
      data-testid={`player-${side}`}
      rotate={side === "r" ? -0.6 : 0.5}
      strokeWidth={active ? 3 : 1.8}
      tone={side === "r" ? "red" : "blue"}
    >
      <div className="flex items-center gap-2.5">
        <PlayerAvatar
          avatar={avatar}
          name={name}
          seed={avatarSeed}
          size={compact ? 40 : 56}
        />
        <div className="min-w-0 flex-1">
          <div
            className={cn(
              "flex min-w-0 font-cute text-ink",
              compact ? "text-[17px]" : "text-[18px]"
            )}
          >
            <span className="truncate">{name}</span>
            {you && (
              <span
                className="ml-1 shrink-0 self-center rounded-[6px_3px_6px_3px] border-[1.5px] px-1 text-[13px] leading-[18px]"
                style={{ borderColor: SIDE_INK[side], color: SIDE_INK[side] }}
                title={c.youTitle.value}
              >
                {c.you}
              </span>
            )}
          </div>
          <div className="truncate font-cute text-[14px] text-pencil">
            <span style={{ color: SIDE_INK[side] }}>{words.side(side)}</span>
            {meta ? <> · {meta}</> : null}
          </div>
        </div>
        <ClockDisplay
          active={active}
          base={clockBase}
          clock={clock}
          compact={compact}
          offset={clockOffset}
          side={side}
          startedAt={clockStartedAt}
          you={you ?? false}
        />
      </div>
      <div
        className={cn(
          "flex items-center gap-1 font-cute text-[14px] text-pencil",
          compact ? "mt-0.5 min-h-5" : "mt-1.5 min-h-6"
        )}
      >
        <span className="shrink-0">{c.captured}</span>
        <span className="flex min-w-0 flex-wrap gap-0.5">
          {captured.length === 0 ? (
            <span className="text-faint">—</span>
          ) : (
            captured.map((t, i) => (
              <PieceToken
                key={`${t}${i}`}
                side={foe}
                size={compact ? 18 : 22}
                type={t}
              />
            ))
          )}
        </span>
        {status && (
          <span
            className="ml-auto shrink-0 pl-1"
            style={{ color: SIDE_INK[side] }}
          >
            {status}
          </span>
        )}
      </div>
    </DoodleCard>
  );
}

function ClockDisplay({
  active,
  base,
  clock,
  compact,
  offset,
  side,
  startedAt,
  you,
}: {
  active: boolean;
  base?: number;
  clock: number | null;
  compact?: boolean;
  offset: number;
  side: Side;
  startedAt?: number | null;
  you: boolean;
}) {
  const { current, ticking } = useCountdown({
    clock,
    active,
    base,
    startedAt,
    offset,
  });
  useClockTick(current, ticking && you);
  if (current === null) return null;
  const low = active && current < 30_000;
  return (
    <div
      className={cn(
        "shrink-0 font-cute tabular-nums",
        compact ? "text-[22px]" : "text-[24px]",
        low && "animate-pulse"
      )}
      data-testid={`clock-${side}`}
      style={{ color: low ? "#d0302a" : SIDE_INK[side] }}
    >
      {formatClock(current)}
    </div>
  );
}

/** Tiny wiggling pencil, for 思考中… */
export function PencilWiggle({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      className={cn("pg-wiggle inline-block size-5 align-[-4px]", className)}
      style={{ animationDuration: "0.5s" }}
      viewBox="0 0 32 32"
    >
      <path
        d="M6 25 L8.5 18.5 L22 5 Q24.5 3.2 26.6 5.4 Q28.6 7.6 26.8 9.8 L13.3 23.4 Z"
        fill="#ffd43b"
        stroke="#2f2b3a"
        strokeLinejoin="round"
        strokeWidth="1.8"
      />
      <path
        d="M6 25 L8.5 18.5 L13.3 23.4 Z"
        fill="#f3d9b1"
        stroke="#2f2b3a"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
      <path d="M6 25 L7.2 21.9 L9.1 23.8 Z" fill="#2f2b3a" />
    </svg>
  );
}

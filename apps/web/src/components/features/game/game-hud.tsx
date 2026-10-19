/**
 * In-game HUD shared by rooms (/r/$code) and 人机对战 (/ai), after mockup
 * 03-match-3d: headline, player cards, torn-strip move list, chat panel,
 * sticky notes (将军 / 求和 / hints) and the mobile bottom sheet.
 */
import {
  type AvatarConfig,
  type ChatLine,
  type ChessPieceType,
  type MoveRecord,
  type PieceType,
  QUICK_CHAT_IDS,
  type QuickChatId,
  type Side,
} from "@papergenerals/game";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  PgAvatar,
  DoodleButton,
  DoodleCard,
  DoodleInput,
  RoughBox,
  Scribble,
  StickyNote,
  Underline,
} from "@/components/doodle";
import { Pen } from "@/components/doodle/lib/pen";
import { useGameVariant, usePieceLabel } from "@/game/game-variant";
import { ChessGlyphIcon } from "./chess-glyph-icon";
import { useGameWords } from "@/game/game-words";
import { formatClock } from "@/game/replay";
import { useClockTick } from "@/game/audio";
import { cn } from "@/lib/utils";
import { useMediaQuery } from "@/hooks/use-media-query";

/** Ink colors of the two sides on paper (mockup 03). */
export const SIDE_INK: Record<Side, string> = { r: "#b8401f", b: "#2a3488" };

/** Pieces each side has captured (red's list holds black pieces). */
export function capturesBy(records: readonly MoveRecord[]) {
  const out: Record<Side, PieceType[]> = { r: [], b: [] };
  records.forEach((m, i) => {
    if (m.captured) out[i % 2 === 0 ? "r" : "b"].push(m.captured);
  });
  return out;
}

/** 第 N 回合 of the move about to be played. */
export const roundOf = (plies: number) => Math.floor(plies / 2) + 1;

/** Desktop HUD layout (side columns) from the `lg` breakpoint up. */
export function useWideLayout() {
  return useMediaQuery("(min-width: 1024px)");
}

// ---------------------------------------------------------------- headline

export function HudHeadline({
  title,
  sub,
  className,
}: {
  title: ReactNode;
  sub?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none text-center [text-shadow:0_0_6px_#f4efe3,0_0_12px_#f4efe3]",
        className
      )}
      data-board-inset="top"
      data-testid="hud-headline"
    >
      <div className="whitespace-nowrap font-hand text-[28px] leading-tight text-ink lg:text-[40px]">
        {title}
      </div>
      {sub && (
        <div className="mt-0.5 whitespace-nowrap font-cute text-[15px] text-pencil">
          {sub}
        </div>
      )}
    </div>
  );
}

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
  const [tick, setTick] = useState<{
    now: number;
    startedAt: number;
  } | null>(null);
  const ticking = active && base !== undefined && startedAt != null;
  useEffect(() => {
    if (!ticking || base === undefined || startedAt == null) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const now = Date.now();
      const left = base - (now + offset - startedAt);
      setTick({ now, startedAt });
      if (left <= 0) return;
      timer = setTimeout(schedule, Math.max(1, Math.ceil(left % 1000 || 1000)));
    };
    timer = setTimeout(schedule, 0);
    return () => clearTimeout(timer);
  }, [base, offset, startedAt, ticking]);

  const now = tick && tick.startedAt === startedAt ? tick.now : null;
  const current =
    ticking && base !== undefined && startedAt != null && now !== null
      ? Math.max(0, base - (now + offset - startedAt))
      : clock;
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

// ---------------------------------------------------------------- move list

export function MoveStrip({
  records,
  ongoing,
  className,
  title = true,
}: {
  records: readonly MoveRecord[];
  /** Show the 「N. ✎ …」 row for the next move. */
  ongoing: boolean;
  className?: string;
  title?: boolean;
}) {
  const ref = useRef<HTMLOListElement>(null);
  const { moves: c } = useIntlayer("game-hud");
  const words = useGameWords();
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [records.length]);
  const last = records.length - 1;
  const cell = (i: number) => {
    const m = records[i];
    if (!m) {
      return i === records.length && ongoing ? (
        <span className="text-faint">✎ …</span>
      ) : (
        <span />
      );
    }
    const side: Side = i % 2 === 0 ? "r" : "b";
    const text = (
      <span className="whitespace-nowrap" style={{ color: SIDE_INK[side] }}>
        {words.move(m)}
      </span>
    );
    return i === last ? (
      <Scribble color={SIDE_INK[side]} seed={i + 3}>
        {text}
      </Scribble>
    ) : (
      text
    );
  };
  const rows: ReactNode[] = [];
  const total = records.length + (ongoing ? 1 : 0);
  for (let i = 0; i < total; i += 2)
    rows.push(
      <li
        className="grid grid-cols-[1.9rem_1fr_1fr] items-center whitespace-nowrap"
        key={i}
      >
        <i className="font-cute text-[13px] text-faint not-italic">
          {i / 2 + 1}.
        </i>
        {cell(i)}
        {cell(i + 1)}
      </li>
    );
  return (
    <div
      className={cn(
        "pointer-events-auto flex min-h-0 flex-col drop-shadow-[2px_5px_6px_rgb(80_60_30/0.18)]",
        className
      )}
      data-testid="move-strip"
    >
      <div className="paper-torn flex min-h-0 flex-1 flex-col px-4 pt-5 pb-3">
        {title && (
          <h3 className="font-hand text-[26px] leading-[30px] text-ink">
            {c.title}
          </h3>
        )}
        <ol
          className="min-h-0 flex-1 overflow-y-auto font-hand text-[19px] leading-[30px] [scrollbar-width:thin]"
          ref={ref}
        >
          {rows.length ? rows : <li className="text-faint">{c.empty}</li>}
        </ol>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- chat

/** Quick phrases in the page's language, by id. */
export function useQuickChat(): Record<QuickChatId, string> {
  const { quick } = useIntlayer("game-hud").chat;
  return useMemo(
    () => ({
      hello: quick.hello.value,
      nice_move: quick.nice_move.value,
      hurry: quick.hurry.value,
      rematch: quick.rematch.value,
      haha: quick.haha.value,
    }),
    [quick]
  );
}

export function ChatPanel({
  lines,
  mySide,
  onSend,
  onQuick,
  canChat,
  spectators,
  className,
  bare,
}: {
  lines: readonly ChatLine[];
  mySide: Side | null;
  onSend: (text: string) => void;
  /** Send a quick phrase by id (shown in each player's language). */
  onQuick: (id: QuickChatId) => void;
  canChat: boolean;
  spectators: number;
  className?: string;
  /** No card / header (inside the mobile sheet). */
  bare?: boolean;
}) {
  const [text, setText] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const { chat: c } = useIntlayer("game-hud");
  const quick = useQuickChat();
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [lines.length]);
  const body = (
    <>
      {!bare && (
        <div className="flex items-baseline gap-3 px-1">
          <Underline className="font-cute text-[19px] text-ink" single>
            {c.title}
          </Underline>
          {spectators > 0 && (
            <span className="font-cute text-[15px] text-faint">
              {c.spectators({ count: spectators })}
            </span>
          )}
        </div>
      )}
      <div
        className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-1 py-2 [scrollbar-width:thin]"
        data-testid="chat-lines"
        ref={ref}
      >
        {lines.length === 0 && (
          <p className="font-hand text-[18px] text-faint">{c.empty}</p>
        )}
        {lines.map((l) => {
          const mine = l.from !== null && l.from === mySide;
          const tint =
            l.from === "r"
              ? { bg: "#fde3c8", stroke: "#8f3a20" }
              : l.from === "b"
                ? { bg: "#e3e8fb", stroke: "#232b6e" }
                : { bg: "#fffdf6", stroke: "#9a93a0" };
          return (
            <div
              className={cn(
                "flex max-w-[88%] flex-col",
                mine ? "items-end self-end" : "items-start self-start"
              )}
              data-mine={mine ? "" : undefined}
              key={`${l.at}-${l.name}-${l.text}`}
            >
              {!mine && (l.from === null || mySide === null) && (
                <span className="px-1 font-cute text-[13px] text-faint">
                  {l.name}
                  {l.from === null && c.spectatorTag}
                </span>
              )}
              <div className="relative isolate px-3 py-1.5 font-hand text-[19px] leading-snug break-all text-ink">
                <RoughBox
                  bg={tint.bg}
                  radius={14}
                  stroke={tint.stroke}
                  strokeWidth={1.5}
                />
                {l.quick ? (quick[l.quick] ?? l.text) : l.text}
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-1.5 px-1 pb-2">
        {QUICK_CHAT_IDS.map((id) => (
          <button
            className="relative isolate px-2 py-0.5 font-cute text-[15px] text-ink hover:-rotate-1 disabled:opacity-50"
            data-quick={id}
            disabled={!canChat}
            key={id}
            onClick={() => onQuick(id)}
            type="button"
          >
            <RoughBox bg="#fff" radius={10} strokeWidth={1.3} />
            {quick[id]}
          </button>
        ))}
      </div>
      <form
        className="px-1"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim() && canChat) onSend(text.trim());
          setText("");
        }}
      >
        <DoodleInput
          aria-label={c.label.value}
          end={
            <DoodleButton disabled={!canChat} size="xs" type="submit">
              {c.send}
            </DoodleButton>
          }
          maxLength={60}
          onChange={(e) => setText(e.target.value)}
          placeholder={c.placeholder.value}
          size="sm"
          value={text}
        />
      </form>
    </>
  );
  if (bare)
    return <div className={cn("flex min-h-0 flex-col", className)}>{body}</div>;
  return (
    <DoodleCard
      className={cn("pointer-events-auto flex min-h-0 flex-col p-3", className)}
      data-testid="chat-panel"
    >
      {body}
    </DoodleCard>
  );
}

// ---------------------------------------------------------------- sticky notes

/** Hand-drawn arrow (mockup 03 「将军!」). Points from bottom-right to top-left. */
function InkArrow({ className }: { className?: string }) {
  const paths = useMemo(() => {
    const p = new Pen(11);
    return [
      p.curve(
        [
          [92, 54],
          [60, 26],
          [10, 14],
        ],
        { stroke: "#b0281e", sw: 2.6 }
      ),
      p.line(
        [
          [10, 14],
          [24, 6],
        ],
        { stroke: "#b0281e", sw: 2.6 }
      ),
      p.line(
        [
          [10, 14],
          [22, 24],
        ],
        { stroke: "#b0281e", sw: 2.6 }
      ),
    ];
  }, []);
  return (
    <svg
      aria-hidden
      className={cn("pointer-events-none overflow-visible", className)}
      viewBox="0 0 100 60"
    >
      {paths}
    </svg>
  );
}

/**
 * 「将军!」 pink sticky pointing at the king in check. `at` = where that king
 * stands on screen (bottom = the viewer's own side).
 */
export function CheckNote({
  at,
  compact,
}: {
  at: "top" | "bottom";
  compact?: boolean;
}) {
  const { check } = useIntlayer("game-hud");
  return (
    <div
      className={cn(
        "pointer-events-none absolute z-20 animate-in zoom-in-50 fade-in duration-300",
        compact
          ? at === "bottom"
            ? "bottom-[150px] left-[calc(50%+56px)]"
            : "top-[150px] left-[calc(50%+56px)]"
          : at === "bottom"
            ? "bottom-[5%] left-[calc(50%+96px)]"
            : "top-[13%] left-[calc(50%+110px)]"
      )}
      data-testid="check-note"
    >
      <InkArrow
        className={cn(
          "absolute",
          compact ? "-top-9 -left-12 w-14" : "-top-12 -left-[84px] w-24",
          at === "top" && "-scale-y-100",
          at === "top" && (compact ? "top-6" : "top-8")
        )}
      />
      <StickyNote
        className={cn(
          "whitespace-nowrap font-brush leading-none text-[#b0281e]",
          compact ? "px-4 py-1 text-[30px]" : "px-6 py-1.5 text-[48px]"
        )}
        rotate={-5}
        tone="pink"
      >
        {check}
      </StickyNote>
    </div>
  );
}

const CHECK_HINT_KEY = "pg-check-hint-seen";

/**
 * True while the viewer is in check for the first time on this device (the
 * 「只有能解将的走法会亮起」 hint).
 */
export function useFirstCheckHint(inCheck: boolean) {
  const [phase, setPhase] = useState<"idle" | "show" | "done">(() => {
    try {
      return localStorage.getItem(CHECK_HINT_KEY) === "1" ? "done" : "idle";
    } catch {
      return "idle";
    }
  });
  // Adjust during render: show for the first check, hide once it is solved.
  if (phase === "idle" && inCheck) setPhase("show");
  if (phase === "show" && !inCheck) setPhase("done");
  useEffect(() => {
    if (phase !== "show") return;
    try {
      localStorage.setItem(CHECK_HINT_KEY, "1");
    } catch {
      // storage disabled: shown once per page
    }
  }, [phase]);
  return phase === "show";
}

export function CheckHintNote({ compact }: { compact?: boolean }) {
  const { checkHint: c } = useIntlayer("game-hud");
  const chess = useGameVariant() === "chess";
  return (
    <StickyNote
      className={cn(
        "pointer-events-none absolute z-20 font-hand leading-tight text-ink animate-in fade-in slide-in-from-left-2 duration-500",
        compact
          ? "bottom-[150px] left-3 w-36 px-3 py-2 text-[16px]"
          : "top-[58%] left-[max(290px,calc(50%-430px))] w-[160px] px-3 py-2.5 text-[19px]"
      )}
      data-testid="check-hint"
      rotate={3}
      tape={false}
      tone="blue"
    >
      {c.line1}
      <br />
      {c.line2}
      <br />
      {chess ? c.line3Chess : c.line3}
    </StickyNote>
  );
}

export function DrawOfferNote({
  onAnswer,
  className,
}: {
  onAnswer: (accept: boolean) => void;
  className?: string;
}) {
  const { drawOffer: c } = useIntlayer("game-hud");
  return (
    <StickyNote
      className={cn(
        "pointer-events-auto absolute z-20 w-[230px] text-center font-hand text-[24px] text-ink animate-in zoom-in-75 fade-in duration-300",
        className
      )}
      data-testid="draw-offer"
      rotate={-2}
    >
      {c.title}
      <p className="font-cute text-[15px] text-pencil">{c.hint}</p>
      <div className="mt-2 flex justify-center gap-2">
        <DoodleButton onClick={() => onAnswer(true)} size="sm" tone="green">
          {c.accept}
        </DoodleButton>
        <DoodleButton onClick={() => onAnswer(false)} size="sm">
          {c.decline}
        </DoodleButton>
      </div>
    </StickyNote>
  );
}

/** Short-lived sticky (notices like 「对方拒绝了和棋」 or 提示：马二进三). */
export function HudToast({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute top-[108px] left-1/2 z-30 -translate-x-1/2",
        className
      )}
    >
      <StickyNote
        className="whitespace-nowrap px-5 py-2 font-hand text-[24px] text-ink animate-in zoom-in-75 fade-in duration-200"
        data-testid="hud-toast"
        rotate={-1.5}
        tape={false}
      >
        {text}
      </StickyNote>
    </div>
  );
}

/** Auto-hiding toast state. */
export function useToast(ms = 2200) {
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), ms);
    return () => clearTimeout(t);
  }, [toast, ms]);
  return [toast, (text: string) => setToast({ id: Date.now(), text })] as const;
}

// ---------------------------------------------------------------- mobile sheet

export type SheetTab = "moves" | "chat";

/**
 * Mobile bottom bar: 棋谱 / 聊天 open a bottom sheet; `actions` (求和、认输…)
 * sit on the right.
 */
export function MobileDock({
  moves,
  chat,
  chatCount = 0,
  actions,
  className,
}: {
  moves: ReactNode;
  chat?: ReactNode;
  chatCount?: number;
  actions?: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState<SheetTab | null>(null);
  const [seen, setSeen] = useState(0);
  const { dock: c } = useIntlayer("game-hud");
  const unread = open === "chat" ? 0 : Math.max(0, chatCount - seen);
  const show = (tab: SheetTab | null) => {
    // Lines read while the chat tab was open count as seen.
    if (open === "chat" || tab === "chat") setSeen(chatCount);
    setOpen(tab);
  };
  return (
    <>
      <div
        className={cn(
          "pointer-events-auto flex items-center gap-1.5",
          className
        )}
      >
        <DoodleButton
          onClick={() => show(open === "moves" ? null : "moves")}
          size="xs"
          tone={open === "moves" ? "yellow" : "plain"}
        >
          {c.moves}
        </DoodleButton>
        {chat && (
          <DoodleButton
            onClick={() => show(open === "chat" ? null : "chat")}
            size="xs"
            tone={open === "chat" ? "yellow" : "plain"}
          >
            {c.chat}
            {unread > 0 && (
              <span className="ml-1 inline-grid size-4 place-items-center rounded-full bg-crayon-red text-[11px] text-white">
                {unread > 9 ? "9+" : unread}
              </span>
            )}
          </DoodleButton>
        )}
        <span className="flex-1" />
        {actions}
      </div>
      {open && (
        <div
          className="pointer-events-auto fixed inset-x-0 bottom-0 z-40 flex h-[56dvh] flex-col px-3 pt-3 pb-[max(env(safe-area-inset-bottom),12px)] animate-in slide-in-from-bottom duration-200"
          data-testid="mobile-sheet"
        >
          <DoodleCard className="flex min-h-0 flex-1 flex-col p-3" tone="white">
            <div className="mb-1 flex items-center gap-4 px-1">
              <button
                className="font-cute text-[18px]"
                onClick={() => show("moves")}
                type="button"
              >
                <Underline hidden={open !== "moves"} single>
                  {c.moves}
                </Underline>
              </button>
              {chat && (
                <button
                  className="font-cute text-[18px]"
                  onClick={() => show("chat")}
                  type="button"
                >
                  <Underline hidden={open !== "chat"} single>
                    {c.chat}
                  </Underline>
                </button>
              )}
              <button
                aria-label={c.close.value}
                className="ml-auto px-2 font-cute text-[22px] text-pencil"
                onClick={() => show(null)}
                type="button"
              >
                ✕
              </button>
            </div>
            <div className="flex min-h-0 flex-1 flex-col">
              {open === "moves" ? moves : chat}
            </div>
          </DoodleCard>
        </div>
      )}
    </>
  );
}

/** 「⋯」 menu for the mobile top bar (视角 / 只看经典棋子 / 邀请…). */
export function MoreMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { dock: c } = useIntlayer("game-hud");
  return (
    <div className="pointer-events-auto relative">
      <DoodleButton
        aria-expanded={open}
        aria-label={c.more.value}
        onClick={() => setOpen((v) => !v)}
        size="xs"
      >
        ⋯
      </DoodleButton>
      {open && (
        <>
          <button
            aria-hidden
            className="fixed inset-0 z-30 cursor-default"
            onClick={() => setOpen(false)}
            tabIndex={-1}
            type="button"
          />
          <DoodleCard
            className="absolute top-full right-0 z-40 mt-2 flex w-44 flex-col gap-2 p-3"
            onClick={() => setOpen(false)}
            tone="white"
          >
            {children}
          </DoodleCard>
        </>
      )}
    </div>
  );
}

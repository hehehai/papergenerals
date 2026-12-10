/**
 * End-of-game page (mockup 06, left half) shared by rooms and 人机对战:
 * big brush verdict, reason / rounds / duration, a short summary computed
 * from the move list, and 再来一局 / 分享对局 / 回大厅.
 */
import {
  type AvatarConfig,
  type EndReason,
  type MoveRecord,
  type PieceType,
  setPieceTypeOf,
  isVoidReason,
  type Side,
} from "@papergenerals/game";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { type ReactNode, useMemo } from "react";
import { useIntlayer } from "react-intlayer";
import {
  DoodleButton,
  DoodleCard,
  PgAvatar,
  Star,
  StickyNote,
  Underline,
} from "@/components/doodle";
import { useGameVariant } from "@/game/game-variant";
import { useGameWords, type Verdict } from "@/game/game-words";
import { capturesBy, PAPER_INK, useWideLayout } from "./layout";
import { PieceCharacter } from "../common/piece-character";
import { ShogiPieceIcon } from "../common/shogi-piece-icon";
import { cn } from "@/lib/utils";
import { shareOrCopy, useFlag } from "../common/share";

export type { Verdict };

export interface ResultPanelProps {
  verdict: Verdict;
  reason: EndReason | null;
  /** Reason as shown (perspective-aware, e.g. 「对方认输」). */
  reasonText: string;
  records: readonly MoveRecord[];
  /** Total thinking time of both sides, when it is known exactly. */
  durationMs: number | null;
  /** e.g. 「10+5」, 「人机 · 高手 · 不计时」. */
  modeText: string;
  viewer: Side | null;
  winner: Side | null;
  /** Piece that made the last move (shown next to the winner's king). */
  lastPiece: { type: PieceType; side: Side } | null;
  /** Main action (再来一局 / 接受再来…). */
  primary: ReactNode;
  /** Extra buttons on the second row (悔一步 / 换个设置…). */
  extra?: ReactNode;
  /** Handwritten note next to the buttons (「墨小白 想再来一局…」). */
  note?: ReactNode;
  /** Sticky note beside the summary. */
  aside?: ReactNode;
  /** More 本局小结 lines (e.g. 提示 2 次). */
  summaryExtra?: string[];
  share: { title: string; text: string; url: string };
  /** The two players (avatar + name) for the 对阵 line. */
  players?: Record<Side, ResultPlayer | null>;
  /** 「看看棋盘」: hide the sheet (controlled by the parent, which shows the HUD). */
  peek: boolean;
  onPeekChange: (peek: boolean) => void;
}

export interface ResultPlayer {
  name: string;
  avatar: AvatarConfig | null;
  /** Fixed avatar when `avatar` is missing (player id). */
  seed?: string | null;
  you?: boolean;
}

function formatDuration(ms: number) {
  const s = Math.round(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

export function ResultPanel(props: ResultPanelProps) {
  const c = useIntlayer("result-panel");
  const words = useGameWords();
  if (props.peek)
    return (
      <div className="pointer-events-none absolute inset-x-0 bottom-[132px] z-30 flex justify-center lg:bottom-6">
        <DoodleButton
          className="pointer-events-auto"
          onClick={() => props.onPeekChange(false)}
          size="sm"
          tone="yellow"
        >
          {c.backToResult({ verdict: words.verdict(props.verdict) })}
        </DoodleButton>
      </div>
    );
  return <ResultSheet {...props} />;
}

function ResultSheet({
  verdict,
  reason,
  reasonText,
  records,
  durationMs,
  modeText,
  viewer,
  winner,
  lastPiece,
  primary,
  extra,
  note,
  aside,
  summaryExtra,
  share,
  players,
  onPeekChange,
}: ResultPanelProps) {
  const [shared, flagShared] = useFlag(2000);
  const c = useIntlayer("result-panel");
  const words = useGameWords();
  const color =
    verdict === "win"
      ? "#d9532c"
      : verdict === "lose"
        ? "#3c4fae"
        : verdict === "draw" || verdict === "void"
          ? "#2f2b3a"
          : PAPER_INK[verdict];
  const rounds = Math.ceil(records.length / 2);

  return (
    <div
      className="absolute inset-0 z-30 overflow-y-auto bg-[rgb(244_239_227/0.9)] animate-in fade-in duration-300"
      data-testid="result-panel"
    >
      {verdict === "win" && <Confetti />}
      <div className="relative mx-auto flex min-h-full max-w-[940px] flex-col justify-center gap-5 px-4 py-6 lg:gap-7 lg:px-8 lg:py-10">
        {/* verdict */}
        <header className="flex flex-wrap items-end gap-x-8 gap-y-3">
          <div className="min-w-0">
            <h2
              className="font-brush text-[68px] leading-none lg:text-[124px]"
              data-testid="result-title"
              style={{ color }}
            >
              <Underline color={color} seed={5}>
                {words.verdict(verdict)}
              </Underline>
            </h2>
            <p className="mt-5 font-cute text-[16px] text-ink-soft lg:text-[20px]">
              <span style={{ color }}>{reasonText}</span>
              {records.length > 0 && c.rounds(rounds)}
              {durationMs !== null &&
                c.duration({ time: formatDuration(durationMs) })}
              {` · ${modeText}`}
            </p>
            {players && (
              <Versus
                players={players}
                voided={verdict === "void"}
                winner={winner}
              />
            )}
          </div>
          <div className="ml-auto flex items-end gap-4">
            <Characters lastPiece={lastPiece} winner={winner} />
          </div>
        </header>

        {/* summary */}
        <div className="flex flex-wrap items-start gap-x-8 gap-y-5">
          <DoodleCard
            className="min-w-[280px] flex-1 px-5 pt-6 pb-4 lg:max-w-[540px]"
            data-testid="result-summary"
            rotate={-0.6}
            tape="top-left"
            tone="white"
          >
            <h3 className="font-hand text-[26px] text-ink">{c.summary}</h3>
            <Summary extra={summaryExtra} records={records} viewer={viewer} />
          </DoodleCard>
          <LastMoveNote reason={reason} records={records} winner={winner} />
          {aside && (
            <StickyNote
              className="w-full max-w-[260px] font-hand text-[20px] leading-snug text-ink sm:w-auto"
              rotate={2}
              tone="green"
            >
              {aside}
            </StickyNote>
          )}
        </div>

        {/* actions */}
        <div className="flex flex-wrap items-center gap-3 lg:gap-5">
          {primary}
          <DoodleButton
            onClick={async () => {
              const r = await shareOrCopy(share);
              if (r === "copied") flagShared();
            }}
            size="lg"
            tone="blue"
          >
            {shared ? c.shared : c.share}
          </DoodleButton>
          <DoodleButton
            render={<LocalizedLink to="/" />}
            size="lg"
            tone="green"
          >
            {c.lobby}
          </DoodleButton>
          {note && (
            <span className="font-hand text-[20px] text-pencil">{note}</span>
          )}
        </div>
        <div className="-mt-2 flex flex-wrap items-center gap-2">
          {extra}
          <DoodleButton
            onClick={() => onPeekChange(true)}
            size="sm"
            tone="ghost"
          >
            {c.peek}
          </DoodleButton>
        </div>
      </div>
    </div>
  );
}

function Characters({
  winner,
  lastPiece,
}: {
  winner: Side | null;
  lastPiece: ResultPanelProps["lastPiece"];
}) {
  const wide = useWideLayout();
  const variant = useGameVariant();
  const chess = variant === "chess";
  if (variant === "shogi") {
    if (!winner) {
      return (
        <div className="flex items-end gap-2" aria-hidden>
          <ShogiPieceIcon
            className={cn("-rotate-6", wide ? "size-28" : "size-20")}
            side="r"
            type="K"
          />
          <ShogiPieceIcon
            className={cn("rotate-6", wide ? "size-28" : "size-20")}
            side="b"
            type="K"
          />
        </div>
      );
    }
    const finisher =
      lastPiece && lastPiece.side === winner && lastPiece.type !== "K"
        ? lastPiece.type
        : null;
    return (
      <div className="relative flex items-end gap-1" aria-hidden>
        <ShogiPieceIcon
          className={cn("-rotate-3", wide ? "size-32" : "size-24")}
          side={winner}
          type="K"
        />
        {finisher && (
          <ShogiPieceIcon
            className={cn("rotate-6 -ml-4", wide ? "size-24" : "size-18")}
            side={winner}
            type={finisher}
          />
        )}
      </div>
    );
  }
  if (!winner)
    return (
      <div className="flex items-end" aria-hidden>
        <PieceCharacter
          className="-rotate-6"
          side="r"
          size={wide ? 128 : 96}
          type="K"
        />
        <PieceCharacter
          className="rotate-6"
          side="b"
          size={wide ? 128 : 96}
          type="K"
        />
      </div>
    );
  // The winner's last piece stands beside the king (a queen that mated, a
  // pawn promoted to a queen…); in chess the queen otherwise.
  const sidekick =
    (lastPiece && lastPiece.side === winner && lastPiece.type !== "K"
      ? setPieceTypeOf(lastPiece.type)
      : null) ?? (chess ? "Q" : null);
  return (
    <div className="relative flex items-end" aria-hidden>
      <span className="inline-block -rotate-3 lg:hidden">
        <PieceCharacter side={winner} size={96} type="K" />
      </span>
      <span className="hidden -rotate-3 lg:block">
        <PieceCharacter side={winner} size={156} type="K" />
      </span>
      {sidekick && (
        <PieceCharacter
          className="-ml-4 rotate-6"
          side={winner}
          size={wide ? 104 : 84}
          type={sidekick}
        />
      )}
      <Star className="absolute -top-2 -left-6 w-8" color="yellow" />
    </div>
  );
}

/** 对阵: both players' avatars and names; the winner gets a star. */
function Versus({
  players,
  winner,
  voided = false,
}: {
  players: Record<Side, ResultPlayer | null>;
  winner: Side | null;
  /** 对局作废: no 「和」 either (G1 phase 3). */
  voided?: boolean;
}) {
  const c = useIntlayer("result-panel");
  const words = useGameWords();
  const one = (side: Side) => {
    const p = players[side];
    if (!p) return null;
    const won = winner === side;
    return (
      <div
        className="flex min-w-0 items-center gap-2"
        data-testid={`result-player-${side}`}
      >
        <span className="relative shrink-0">
          <PgAvatar config={p.avatar} name={p.name} seed={p.seed} size={52} />
          {won && (
            <Star
              className="absolute -top-2 -right-2 w-6 rotate-12"
              color="yellow"
            />
          )}
        </span>
        <span className="min-w-0 font-cute text-[16px] leading-tight lg:text-[18px]">
          <span className="block truncate text-ink">
            {p.name}
            {p.you ? c.youTag : ""}
          </span>
          <span style={{ color: PAPER_INK[side] }}>
            {words.side(side)}
            {won ? c.won : winner || voided ? "" : c.drew}
          </span>
        </span>
      </div>
    );
  };
  return (
    <div
      className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2"
      data-testid="result-versus"
    >
      {one("r")}
      <span className="font-brush text-[28px] text-ink-soft">{c.versus}</span>
      {one("b")}
    </div>
  );
}

function Item({ children }: { children: ReactNode }) {
  return (
    <li className="flex gap-2">
      <span className="text-faint">✎</span>
      <span>{children}</span>
    </li>
  );
}

function Summary({
  records,
  viewer,
  extra,
}: {
  records: readonly MoveRecord[];
  viewer: Side | null;
  extra?: string[];
}) {
  const { stats: c } = useIntlayer("result-panel");
  const words = useGameWords();
  const stats = useMemo(() => {
    const caps = capturesBy(records);
    const checks = { r: 0, b: 0 };
    records.forEach((m, i) => {
      if (m.check) checks[i % 2 === 0 ? "r" : "b"]++;
    });
    return { caps, checks };
  }, [records]);
  const foe: Side | null = viewer ? (viewer === "r" ? "b" : "r") : null;
  return (
    <ul className="mt-1 space-y-1 font-cute text-[17px] text-ink-soft">
      <Item>
        {c.plies(records.length)}
        {c.roundsParen(Math.ceil(records.length / 2))}
      </Item>
      {viewer && foe ? (
        <>
          <Item>
            {c.captures}{" "}
            <b className="font-normal text-[#c8401f]">
              {stats.caps[viewer].length}
            </b>
            {c.lost({ count: stats.caps[foe].length })}
          </Item>
          <Item>
            {c.checks({
              given: stats.checks[viewer],
              taken: stats.checks[foe],
            })}
          </Item>
        </>
      ) : (
        <>
          <Item>
            {c.capturesBoth({
              rs: words.side("r"),
              bs: words.side("b"),
              r: stats.caps.r.length,
              b: stats.caps.b.length,
            })}
          </Item>
          <Item>
            {c.checksBoth({
              rs: words.side("r"),
              bs: words.side("b"),
              r: stats.checks.r,
              b: stats.checks.b,
            })}
          </Item>
        </>
      )}
      {extra?.map((t) => (
        <Item key={t}>{t}</Item>
      ))}
    </ul>
  );
}

/** The game's last move on a sticky (制胜一步 when it ended the game). */
function LastMoveNote({
  records,
  winner,
  reason,
}: {
  records: readonly MoveRecord[];
  winner: Side | null;
  reason: EndReason | null;
}) {
  const { lastMove: c } = useIntlayer("result-panel");
  const words = useGameWords();
  const last = records[records.length - 1];
  if (!last) return null;
  const side: Side = records.length % 2 === 1 ? "r" : "b";
  const decisive =
    (reason === "checkmate" || reason === "stalemate") && winner === side;
  return (
    <StickyNote
      className="min-w-[210px] px-6 pt-5 pb-4 text-center"
      data-testid="last-move"
      rotate={-3}
    >
      <div className="font-hand text-[20px] text-[#3a3020]">
        {decisive ? c.decisive : c.last}
      </div>
      <div
        className="my-1 font-brush text-[40px] leading-tight"
        style={{ color: PAPER_INK[side] }}
      >
        <Underline color={PAPER_INK[side]} single seed={9}>
          {words.move(last)}
        </Underline>
      </div>
      <div className="font-cute text-[15px] text-pencil">
        {words.round(Math.ceil(records.length / 2))} · {words.side(side)}
      </div>
    </StickyNote>
  );
}

const CONFETTI = (() => {
  const colors = [
    "#e0572e",
    "#3c4fae",
    "#f0b020",
    "#7fae5a",
    "#d0607a",
    "#b9a0e8",
  ];
  let seed = 7;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  return Array.from({ length: 34 }, (_, i) => ({
    x: rnd() * 100,
    y: rnd() * 44,
    r: rnd() * 360,
    c: colors[i % colors.length]!,
    kind: i % 3,
  }));
})();

/** Scattered paper confetti (static, deterministic). */
function Confetti() {
  const bits = CONFETTI;
  return (
    <svg
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 h-[60%] w-full"
      preserveAspectRatio="none"
      viewBox="0 0 100 100"
    >
      {bits.map((b, i) => (
        <g key={i} transform={`translate(${b.x} ${b.y}) rotate(${b.r})`}>
          {b.kind === 0 ? (
            <path
              d="M-1.2 0 q0.6 -0.8 1.2 0 t1.2 0"
              fill="none"
              stroke={b.c}
              strokeLinecap="round"
              strokeWidth="2.4"
              vectorEffect="non-scaling-stroke"
            />
          ) : b.kind === 1 ? (
            <path
              d="M0 0 L1 0"
              stroke={b.c}
              strokeLinecap="round"
              strokeWidth="3"
              vectorEffect="non-scaling-stroke"
            />
          ) : (
            <circle cx="0" cy="0" fill={b.c} r="0.35" />
          )}
        </g>
      ))}
    </svg>
  );
}

export function verdictFor(
  result: "r" | "b" | "draw",
  viewer: Side | null,
  reason?: EndReason | null
): Verdict {
  if (isVoidReason(reason)) return "void";
  if (result === "draw") return "draw";
  if (!viewer) return result;
  return result === viewer ? "win" : "lose";
}

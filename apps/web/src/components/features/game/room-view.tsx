import {
  END_REASON_LABELS,
  legalMoves,
  type PlayerInfo,
  rankFor,
  type RoomState,
  type Side,
  type Square,
  sameSquare,
  other,
} from "@papergenerals/game";
import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { BoardScene, Designs } from "@/game/board-scene";
import { formatClock, replay } from "@/game/replay";
import { useMyDesigns } from "@/game/use-my-designs";
import { remainingMs, useRoom } from "@/game/use-room";
import { BoardView } from "./board-view";
import { ConnectionModeBadge } from "./connection-badge";

const QUICK_CHAT = [
  "你好！",
  "好棋！",
  "快点吧～",
  "再来一局？",
  "让我想想…",
  "哈哈",
];

export function RoomView({ code }: { code: string }) {
  const myDesigns = useMyDesigns();
  const room = useRoom(code, { myDesigns });
  const { state } = room;
  const sceneRef = useRef<BoardScene | null>(null);
  const [classicOnly, setClassicOnly] = useState(false);
  const [toast, setToast] = useState<{
    id: number;
    text: string;
    tone: "red" | "blue" | "yellow";
  } | null>(null);
  const animating = useRef<Promise<void>>(Promise.resolve());

  const mySide = state?.you.side ?? null;
  const orientation: Side = mySide ?? "r";
  const replayed = useMemo(() => replay(state?.moves ?? []), [state?.moves]);
  const turn = replayed.game.turn;
  const stateRef = useRef(state);
  stateRef.current = state;

  const designs: Designs = useMemo(() => {
    if (!state || classicOnly || !state.settings.allowCustomPieces)
      return { r: null, b: null };
    return state.designs;
  }, [classicOnly, state]);

  // ------------------------------------------------------------ scene sync
  const syncScene = useCallback(() => {
    const scene = sceneRef.current;
    const s = stateRef.current;
    if (!scene || !s) return;
    const { game, lost } = replay(s.moves);
    scene.setPosition(game.board, lost);
    scene.clearTrails();
    const last = s.moves[s.moves.length - 1];
    if (last)
      scene.markLastMove(
        last.from,
        last.to,
        s.moves.length % 2 === 1 ? "r" : "b"
      );
    scene.setSelection(null);
  }, []);

  const onReady = useCallback(
    (scene: BoardScene) => {
      sceneRef.current = scene;
      scene.setDesigns(designsRef.current);
      syncScene();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [syncScene]
  );

  const designsRef = useRef(designs);
  designsRef.current = designs;
  useEffect(() => {
    sceneRef.current?.setDesigns(designs);
  }, [designs]);

  useEffect(
    () =>
      room.subscribe((e) => {
        if (e.type === "resync") {
          animating.current = animating.current.then(() => syncScene());
          selectedRef.current = null;
        } else if (e.type === "moved") {
          selectedRef.current = null;
          const scene = sceneRef.current;
          animating.current = animating.current.then(() =>
            scene?.playMove(e.move.from, e.move.to)
          );
          if (e.move.check) flash("将军！", e.ply % 2 === 1 ? "red" : "blue");
        }
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [room.subscribe, syncScene]
  );

  useEffect(() => {
    if (room.notice) flash(room.notice.text, "yellow");
  }, [room.notice]);

  function flash(text: string, tone: "red" | "blue" | "yellow") {
    setToast({ id: Date.now(), text, tone });
  }
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  // ------------------------------------------------------------ input
  const selectedRef = useRef<Square | null>(null);
  const select = (
    scene: BoardScene,
    sq: Square | null,
    targets: Square[] = [],
    side: Side = "r"
  ) => {
    selectedRef.current = sq;
    scene.setSelection(sq, targets, side);
  };
  const onSquareClick = useCallback(
    (sq: Square) => {
      const s = stateRef.current;
      const scene = sceneRef.current;
      if (!s || !scene || s.status !== "playing" || !s.you.side) return;
      const { game } = replay(s.moves);
      const piece = game.board[sq[1]]![sq[0]];
      if (game.turn !== s.you.side) {
        if (piece?.side === s.you.side) scene.shake(sq);
        return;
      }
      const sel = selectedRef.current;
      if (
        sel &&
        legalMoves(game.board, sel[0], sel[1]).some((t) => sameSquare(t, sq))
      ) {
        room.move([sel[0], sel[1]], [sq[0], sq[1]], s.moves.length);
        select(scene, null);
        return;
      }
      if (piece && piece.side === s.you.side) {
        select(scene, sq, legalMoves(game.board, sq[0], sq[1]), piece.side);
        return;
      }
      if (piece) scene.shake(sq);
      select(scene, null);
    },
    [room]
  );

  // Test hook (dev only): click a board square without raycasting.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    (window as unknown as { __pg?: unknown }).__pg = {
      click: onSquareClick,
      state: () => stateRef.current,
      scene: () => sceneRef.current,
    };
  }, [onSquareClick]);

  // ------------------------------------------------------------ clocks
  const [, tick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 250);
    return () => clearInterval(t);
  }, []);

  if (!state) {
    return (
      <div className="pg-surface pg-hand grid h-dvh place-items-center text-3xl">
        {room.status === "reconnecting"
          ? "连接断开，正在重连…"
          : "正在进入房间…"}
      </div>
    );
  }

  const top: Side = other(orientation);
  const bottom: Side = orientation;
  const lastMove = state.moves[state.moves.length - 1];

  return (
    <div className="pg-surface relative h-dvh w-full overflow-hidden select-none">
      <BoardView
        orientation={orientation}
        onReady={onReady}
        onSquareClick={onSquareClick}
        className="absolute inset-0"
      />

      {/* top bar */}
      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 md:p-4">
        <div className="pointer-events-auto flex min-w-0 items-center gap-3">
          <Link
            to="/"
            className="pg-brush shrink-0 whitespace-nowrap text-2xl md:text-4xl"
            style={{ transform: "rotate(-2deg)" }}
          >
            纸上谈兵
          </Link>
          <span className="pg-cute hidden shrink-0 rounded-md bg-white/70 px-2 py-0.5 text-sm text-[var(--pg-red)] sm:inline">
            XQ-{state.code}
          </span>
          <span className="pg-hand hidden text-lg text-[var(--pg-muted)] sm:inline">
            {state.settings.mode === "ranked" ? "积分赛" : "友谊赛"} ·{" "}
            {state.settings.timeControl
              ? `${state.settings.timeControl.initialMs / 60000}+${state.settings.timeControl.incrementMs / 1000}`
              : "不限时"}
            {state.spectators > 0 && ` · ${state.spectators} 人观战`}
          </span>
          <ConnectionModeBadge transport={room.transport} />
          {room.status !== "open" && (
            <span className="pg-hand text-lg text-[var(--pg-red)]">
              连接中断，重连中…
            </span>
          )}
        </div>
        <div className="pointer-events-auto flex flex-wrap justify-end gap-2">
          <ShareButton code={state.code} />
          <button
            type="button"
            className="pg-btn"
            data-size="sm"
            onClick={() => sceneRef.current?.resetView()}
          >
            ◎ 视角
          </button>
          <button
            type="button"
            className="pg-btn"
            data-size="sm"
            data-tone={classicOnly ? "green" : undefined}
            onClick={() => setClassicOnly((v) => !v)}
          >
            {classicOnly ? "✓ 只看经典棋子" : "只看经典棋子"}
          </button>
        </div>
      </header>

      {/* players */}
      <div className="pointer-events-none absolute top-16 left-3 md:top-20 md:left-4">
        <PlayerCard
          state={state}
          side={top}
          turn={turn}
          clockOffset={room.clockOffset}
          you={false}
        />
      </div>
      <div className="pointer-events-none absolute bottom-14 left-3 md:bottom-6 md:left-4">
        <PlayerCard
          state={state}
          side={bottom}
          turn={turn}
          clockOffset={room.clockOffset}
          you={mySide === bottom}
        />
      </div>

      {/* right column: moves + chat */}
      <aside className="absolute top-20 right-3 bottom-24 hidden w-56 flex-col gap-3 md:flex lg:w-64">
        <div
          className="pg-strip flex min-h-0 flex-1 flex-col px-3 py-2"
          style={{ transform: "rotate(1deg)" }}
        >
          <h3 className="pg-hand text-2xl">棋谱</h3>
          <MoveList state={state} />
        </div>
        <ChatBox
          lines={room.chat}
          onSend={(text) => room.send({ t: "chat", text })}
          canChat={room.status === "open"}
        />
      </aside>

      {/* actions */}
      {state.status === "playing" && mySide && (
        <div className="absolute right-3 bottom-4 flex gap-2 md:right-4">
          <button
            type="button"
            className="pg-btn"
            data-size="sm"
            disabled={!!state.drawOffer}
            onClick={() => room.send({ t: "draw_offer" })}
          >
            求和
          </button>
          <button
            type="button"
            className="pg-btn"
            data-size="sm"
            data-tone="red"
            onClick={() =>
              confirm("确定认输吗？") && room.send({ t: "resign" })
            }
          >
            认输
          </button>
        </div>
      )}

      {/* draw offer prompt */}
      {state.status === "playing" &&
        mySide &&
        state.drawOffer === other(mySide) && (
          <div
            className="pg-sticky absolute top-1/3 left-1/2 z-10 -translate-x-1/2 text-center text-2xl"
            style={{ transform: "translateX(-50%) rotate(-2deg)" }}
          >
            对方提议和棋
            <div className="mt-3 flex justify-center gap-2">
              <button
                type="button"
                className="pg-btn"
                data-tone="green"
                data-size="sm"
                onClick={() => room.send({ t: "draw_answer", accept: true })}
              >
                同意
              </button>
              <button
                type="button"
                className="pg-btn"
                data-size="sm"
                onClick={() => room.send({ t: "draw_answer", accept: false })}
              >
                拒绝
              </button>
            </div>
          </div>
        )}

      {state.status === "waiting" && <WaitingPanel state={state} />}
      {state.status === "ended" && (
        <ResultPanel
          state={state}
          onRematch={() => room.send({ t: "rematch" })}
        />
      )}

      {toast && (
        <div
          key={toast.id}
          className="pg-brush pg-sticky pg-pop pointer-events-none absolute top-[38%] left-1/2 z-20 px-10 text-6xl md:text-7xl"
          data-tone={toast.tone === "blue" ? "blue" : undefined}
          style={{
            color:
              toast.tone === "red"
                ? "var(--pg-red)"
                : toast.tone === "blue"
                  ? "var(--pg-blue)"
                  : "var(--pg-ink)",
            fontSize: toast.tone === "yellow" ? "1.75rem" : undefined,
          }}
        >
          {toast.text}
        </div>
      )}

      {lastMove && state.status === "playing" && (
        <div className="pg-hand pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 text-lg text-[var(--pg-muted)] md:block">
          {turn === mySide
            ? "轮到你了"
            : mySide
              ? "等待对手…"
              : `${turn === "r" ? "红方" : "黑方"}走棋`}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- pieces of UI

function PlayerCard({
  state,
  side,
  turn,
  clockOffset,
  you,
}: {
  state: RoomState;
  side: Side;
  turn: Side;
  clockOffset: number;
  you: boolean;
}) {
  const p: PlayerInfo | null = state.players[side];
  const active = state.status === "playing" && turn === side;
  const ms = remainingMs(state, side, clockOffset);
  const low = ms !== null && ms < 30_000 && active;
  const rank = p?.rating != null ? rankFor(p.rating) : null;
  const change = state.ratingChange?.[side];
  return (
    <div
      className="pg-sticky min-w-40 !px-3 !py-2 transition-transform md:min-w-52 md:!px-[1.1rem] md:!py-[0.9rem]"
      data-tone={side === "b" ? "blue" : undefined}
      style={{
        transform: `rotate(${side === "r" ? -2 : 1.5}deg) scale(${active ? 1.04 : 1})`,
        outline: active
          ? `3px solid ${side === "r" ? "var(--pg-red)" : "var(--pg-blue)"}`
          : undefined,
      }}
    >
      <div className="flex items-center gap-2">
        <span
          className="inline-block size-3 rounded-full"
          style={{
            background: side === "r" ? "var(--pg-red)" : "var(--pg-blue)",
          }}
        />
        <span className="text-xl md:text-2xl">{p ? p.name : "空位"}</span>
        {you && (
          <span className="text-base text-[var(--pg-muted)]">（我）</span>
        )}
        {p && !p.connected && (
          <span className="text-sm text-[var(--pg-red)]">离线</span>
        )}
      </div>
      <div className="mt-1 flex items-end justify-between gap-4">
        <span className="text-base text-[var(--pg-muted)]">
          {side === "r" ? "红方" : "黑方"}
          {p?.guest && " · 游客"}
          {rank && ` · ${rank.name} `}
          {change
            ? `${Math.round(change.before)} → ${Math.round(change.after)}`
            : p?.rating != null
              ? Math.round(p.rating)
              : ""}
        </span>
        <span
          className="pg-cute text-2xl tabular-nums"
          style={{ color: low ? "var(--pg-red)" : undefined }}
        >
          {formatClock(ms)}
        </span>
      </div>
    </div>
  );
}

function MoveList({ state }: { state: RoomState }) {
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [state.moves.length]);
  const rows = [];
  for (let i = 0; i < state.moves.length; i += 2)
    rows.push(
      <li key={i} className="flex gap-2">
        <span className="w-6 text-right text-base text-[var(--pg-muted)]">
          {i / 2 + 1}.
        </span>
        <span className="text-[var(--pg-red)]">{state.moves[i]!.notation}</span>
        <span className="text-[var(--pg-blue)]">
          {state.moves[i + 1]?.notation ?? ""}
        </span>
      </li>
    );
  return (
    <ol
      ref={ref}
      className="pg-hand min-h-0 flex-1 overflow-y-auto text-xl leading-[30px]"
    >
      {rows.length ? (
        rows
      ) : (
        <li className="text-[var(--pg-muted)]">还没有落子</li>
      )}
    </ol>
  );
}

function ChatBox({
  lines,
  onSend,
  canChat,
}: {
  lines: { name: string; text: string; from: Side | null; at: number }[];
  onSend: (t: string) => void;
  canChat: boolean;
}) {
  const [text, setText] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [lines.length]);
  return (
    <div className="pg-card flex h-56 flex-col p-2">
      <div
        ref={ref}
        className="pg-hand min-h-0 flex-1 space-y-1 overflow-y-auto text-lg"
      >
        {lines.length === 0 && (
          <p className="text-[var(--pg-muted)]">打个招呼吧～</p>
        )}
        {lines.map((l) => (
          <p key={`${l.at}-${l.name}`}>
            <span
              style={{
                color:
                  l.from === "r"
                    ? "var(--pg-red)"
                    : l.from === "b"
                      ? "var(--pg-blue)"
                      : "var(--pg-muted)",
              }}
            >
              {l.name}：
            </span>
            {l.text}
          </p>
        ))}
      </div>
      <div className="mt-1 flex flex-wrap gap-1">
        {QUICK_CHAT.map((q) => (
          <button
            key={q}
            type="button"
            className="pg-hand rounded border border-dashed border-black/30 px-1.5 text-base hover:bg-black/5"
            disabled={!canChat}
            onClick={() => onSend(q)}
          >
            {q}
          </button>
        ))}
      </div>
      <form
        className="mt-1 flex gap-1"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) onSend(text.trim());
          setText("");
        }}
      >
        <input
          className="pg-input min-w-0 flex-1 text-base"
          value={text}
          maxLength={60}
          placeholder="说点什么…"
          onChange={(e) => setText(e.target.value)}
        />
        <button
          type="submit"
          className="pg-btn"
          data-size="sm"
          disabled={!canChat}
        >
          发送
        </button>
      </form>
    </div>
  );
}

function useShareLink(code: string) {
  const [link, setLink] = useState(`/r/${code}`);
  useEffect(() => setLink(`${location.origin}/r/${code}`), [code]);
  return link;
}

function ShareButton({ code }: { code: string }) {
  const link = useShareLink(code);
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className="pg-btn"
      data-size="sm"
      data-tone="primary"
      onClick={async () => {
        try {
          if (navigator.share)
            await navigator.share({ title: "来纸上谈兵杀一盘", url: link });
          else await navigator.clipboard.writeText(link);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          // user cancelled
        }
      }}
    >
      {copied ? "已复制 ✓" : "⇪ 邀请"}
    </button>
  );
}

function WaitingPanel({ state }: { state: RoomState }) {
  const link = useShareLink(state.code);
  const [copied, setCopied] = useState(false);
  const seated = state.you.side;
  return (
    <div className="absolute inset-0 z-10 grid place-items-center bg-[rgb(60_50_40/0.18)] p-4">
      <div
        className="pg-card pg-tape w-full max-w-lg p-6"
        style={{ transform: "rotate(-1deg)" }}
      >
        <h2 className="pg-brush text-4xl">
          {seated ? "等对手入座…" : "这一局还没开始"}
        </h2>
        <p
          className="pg-cute mt-2 text-5xl tracking-widest text-[var(--pg-red)]"
          style={{ transform: "rotate(-2deg)" }}
        >
          XQ-{state.code}
        </p>
        <p className="pg-hand mt-3 text-xl">
          把链接发给朋友，对方打开就能坐到你对面。
        </p>
        <div className="mt-3 flex gap-2">
          <input
            className="pg-input min-w-0 flex-1 font-mono text-sm"
            readOnly
            value={link}
            onFocus={(e) => e.currentTarget.select()}
          />
          <button
            type="button"
            className="pg-btn"
            data-tone="primary"
            onClick={async () => {
              await navigator.clipboard?.writeText(link);
              setCopied(true);
            }}
          >
            {copied ? "已复制" : "复制"}
          </button>
        </div>
        <div className="pg-hand mt-4 grid grid-cols-2 gap-3 text-xl">
          {(["r", "b"] as const).map((s) => (
            <div
              key={s}
              className="pg-sticky text-center"
              data-tone={s === "b" ? "blue" : undefined}
            >
              <div
                style={{
                  color: s === "r" ? "var(--pg-red)" : "var(--pg-blue)",
                }}
              >
                {s === "r" ? "红方" : "黑方"}
              </div>
              <div className="text-2xl">
                {state.players[s]?.name ?? (
                  <span className="pg-wiggle inline-block text-[var(--pg-muted)]">
                    等待加入…
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
        <p className="pg-hand mt-4 text-base text-[var(--pg-muted)]">
          {state.settings.mode === "ranked"
            ? "积分赛：双方都需登录，输赢计入积分。"
            : "友谊赛：不计积分，游客也能玩。"}
          {state.settings.allowCustomPieces
            ? " 双方可以使用自己画的棋子。"
            : " 本局只用经典棋子。"}
        </p>
      </div>
    </div>
  );
}

function ResultPanel({
  state,
  onRematch,
}: {
  state: RoomState;
  onRematch: () => void;
}) {
  const me = state.you.side;
  const title =
    state.result === "draw"
      ? "和棋"
      : me
        ? state.result === me
          ? "你赢了！"
          : "你输了"
        : state.result === "r"
          ? "红方胜"
          : "黑方胜";
  const won = me && state.result === me;
  const change = me ? state.ratingChange?.[me] : null;
  const delta = change ? Math.round(change.after - change.before) : null;
  return (
    <div className="absolute inset-0 z-10 grid place-items-center bg-[rgb(60_50_40/0.18)] p-4">
      <div
        className="pg-card pg-tape w-full max-w-md p-6 text-center"
        style={{ transform: "rotate(1deg)" }}
      >
        <h2
          className="pg-brush text-6xl"
          style={{
            color: won
              ? "var(--pg-red)"
              : state.result === "draw"
                ? "var(--pg-ink)"
                : "var(--pg-blue)",
          }}
        >
          {title}
        </h2>
        <p className="pg-hand mt-2 text-2xl">
          {state.reason ? END_REASON_LABELS[state.reason] : ""} · 共{" "}
          {Math.ceil(state.moves.length / 2)} 回合
        </p>
        {delta !== null && (
          <p
            className="pg-cute mt-2 text-4xl"
            style={{ color: delta >= 0 ? "#2b8a3e" : "var(--pg-red)" }}
          >
            {delta >= 0 ? `+${delta}` : delta} 积分
          </p>
        )}
        <div className="mt-5 flex justify-center gap-3">
          {me && (
            <button
              type="button"
              className="pg-btn"
              data-tone="primary"
              data-size="lg"
              disabled={state.rematch[me]}
              onClick={onRematch}
            >
              {state.rematch[me]
                ? "等对方同意…"
                : state.rematch[other(me)]
                  ? "对方想再来！接受"
                  : "再来一局"}
            </button>
          )}
          <Link to="/" className="pg-btn" data-size="lg">
            回大厅
          </Link>
        </div>
      </div>
    </div>
  );
}

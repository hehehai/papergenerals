import {
  END_REASON_LABELS,
  ENGINE_LEVEL_ORDER,
  ENGINE_LEVELS,
  type EngineLevel,
  legalMoves,
  type Move,
  type MoveRecord,
  notation,
  other,
  DEFAULT_SET,
  type Side,
  type Square,
  sameSquare,
} from "@papergenerals/game";
import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AI_TIME_CONTROLS,
  type AiGameState,
  type AiSettings,
  aiRemainingMs,
  loadAiGame,
  loadAiSettings,
  newAiGame,
  saveAiGame,
  saveAiSettings,
  settingsOf,
} from "@/game/ai-game";
import type { BoardScene, Designs } from "@/game/board-scene";
import { EngineCancelledError, EngineClient } from "@/game/engine-client";
import { getGuestIdentity } from "@/game/guest";
import { formatClock, replay } from "@/game/replay";
import { useMyDesigns } from "@/game/use-my-designs";
import { authClient } from "@/lib/auth-client";
import { BoardView } from "./board-view";

/** The computer never answers faster than this (feels less robotic). */
const MIN_THINK_MS = 450;
const HINT_TIME_MS = 1200;

type Tone = "red" | "blue" | "yellow";

export function AiGameView() {
  // ------------------------------------------------------------ state
  const [game, setGameState] = useState<AiGameState | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [settings, setSettings] = useState<AiSettings>(() => ({
    level: "normal",
    side: "r",
    timeControl: null,
  }));
  const gameRef = useRef<AiGameState | null>(null);
  const setGame = useCallback((g: AiGameState | null) => {
    gameRef.current = g;
    setGameState(g);
    saveAiGame(g);
  }, []);

  useEffect(() => {
    const saved = loadAiGame();
    setSettings(loadAiSettings());
    gameRef.current = saved;
    setGameState(saved);
    setSetupOpen(!saved);
    setLoaded(true);
  }, []);

  const engine = useMemo(() => new EngineClient(), []);
  useEffect(() => () => engine.dispose(), [engine]);

  const [thinking, setThinking] = useState(false);
  const [hinting, setHinting] = useState(false);
  const [levelOpen, setLevelOpen] = useState(false);
  const [classicOnly, setClassicOnly] = useState(false);
  const [lastInfo, setLastInfo] = useState<{
    depth: number;
    score: number;
    book: boolean;
  } | null>(null);
  const [toast, setToast] = useState<{
    id: number;
    text: string;
    tone: Tone;
  } | null>(null);
  const flash = useCallback((text: string, tone: Tone) => {
    setToast({ id: Date.now(), text, tone });
  }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 1800);
    return () => clearTimeout(t);
  }, [toast]);

  const replayed = useMemo(() => replay(game?.moves ?? []), [game?.moves]);
  const turn = replayed.game.turn;
  const human: Side = game?.human ?? "r";
  const computer = other(human);
  const outcome = game
    ? (game.ended ??
      (replayed.game.result
        ? { result: replayed.game.result, reason: replayed.game.reason! }
        : null))
    : null;
  const over = !!outcome;
  const playing = !!game && !over && !setupOpen;

  // ------------------------------------------------------------ names & designs
  const { data: session } = authClient.useSession();
  const [guestName, setGuestName] = useState("你");
  useEffect(() => setGuestName(getGuestIdentity().name), []);
  const myName = session?.user?.name || guestName;

  const myDesigns = useMyDesigns();
  const designs: Designs = useMemo(() => {
    if (classicOnly) return { r: null, b: null };
    return human === "r"
      ? { r: myDesigns, b: DEFAULT_SET }
      : { r: DEFAULT_SET, b: myDesigns };
  }, [classicOnly, human, myDesigns]);

  // ------------------------------------------------------------ scene
  const sceneRef = useRef<BoardScene | null>(null);
  const animating = useRef<Promise<void>>(Promise.resolve());
  const selectedRef = useRef<Square | null>(null);
  const designsRef = useRef(designs);
  designsRef.current = designs;

  const syncScene = useCallback(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const moves = gameRef.current?.moves ?? [];
    const { game: g, lost } = replay(moves);
    scene.setPosition(g.board, lost);
    scene.clearTrails();
    const last = moves[moves.length - 1];
    if (last)
      scene.markLastMove(last.from, last.to, moves.length % 2 ? "r" : "b");
    scene.setSelection(null);
    selectedRef.current = null;
  }, []);

  const onReady = useCallback(
    (scene: BoardScene) => {
      sceneRef.current = scene;
      scene.setDesigns(designsRef.current);
      syncScene();
    },
    [syncScene]
  );
  useEffect(() => {
    sceneRef.current?.setDesigns(designs);
  }, [designs]);

  /** Snap the scene to the current state once running animations finish. */
  const resync = useCallback(() => {
    animating.current = animating.current.then(() => syncScene());
  }, [syncScene]);

  // ------------------------------------------------------------ moves
  const commitMove = useCallback(
    (move: Move): boolean => {
      const s = gameRef.current;
      if (!s || s.ended) return false;
      const { game: g } = replay(s.moves);
      if (g.over) return false;
      const mover = g.turn;
      const res = g.play(move, mover);
      if (!res.ok) return false;
      const now = Date.now();
      let clocks = s.clocks;
      if (clocks && s.timeControl)
        clocks = {
          ...clocks,
          [mover]:
            Math.max(0, clocks[mover] - (now - s.turnStartedAt)) +
            s.timeControl.incrementMs,
        };
      setGame({
        ...s,
        moves: [
          ...s.moves,
          {
            from: [move.from[0], move.from[1]],
            to: [move.to[0], move.to[1]],
          },
        ],
        clocks,
        turnStartedAt: now,
      });
      selectedRef.current = null;
      const scene = sceneRef.current;
      animating.current = animating.current.then(() =>
        scene?.playMove(move.from, move.to)
      );
      if (res.record.check && !g.over)
        flash("将军！", mover === "r" ? "red" : "blue");
      return true;
    },
    [flash, setGame]
  );

  // Computer's turn: ask the worker, wait for animations, play.
  const level = game?.level ?? "normal";
  const computerToMove = playing && turn === computer;
  const moves = game?.moves;
  useEffect(() => {
    if (!computerToMove || !moves) return;
    let cancelled = false;
    setThinking(true);
    const started = performance.now();
    const s = gameRef.current!;
    const left = aiRemainingMs(s, computer, computer, true);
    const levelTime = ENGINE_LEVELS[level].timeMs;
    const timeMs =
      left === null ? undefined : Math.min(levelTime, Math.max(150, left / 25));
    engine
      .search(moves, timeMs === undefined ? { level } : { level, timeMs })
      .then(async (res) => {
        const wait = MIN_THINK_MS - (performance.now() - started);
        if (wait > 0) await new Promise((r) => setTimeout(r, wait));
        await animating.current;
        if (cancelled) return;
        setThinking(false);
        setLastInfo({ depth: res.depth, score: res.score, book: res.book });
        if (res.move) commitMove(res.move);
      })
      .catch((error: unknown) => {
        if (cancelled || error instanceof EngineCancelledError) return;
        console.error(error);
        setThinking(false);
        flash("电脑走神了，点「重新开始」或刷新试试", "yellow");
      });
    return () => {
      cancelled = true;
      engine.cancel();
      setThinking(false);
    };
  }, [computerToMove, moves, level, computer, engine, commitMove, flash]);

  // ------------------------------------------------------------ input
  const select = (
    scene: BoardScene,
    sq: Square | null,
    targets: Square[] = []
  ) => {
    selectedRef.current = sq;
    scene.setSelection(sq, targets, human);
  };
  const onSquareClick = useCallback(
    (sq: Square) => {
      const s = gameRef.current;
      const scene = sceneRef.current;
      if (!s || !scene || setupOpen) return;
      const { game: g } = replay(s.moves);
      if (g.over || s.ended) return;
      const piece = g.board[sq[1]]![sq[0]];
      if (g.turn !== s.human) {
        if (piece?.side === s.human) scene.shake(sq);
        return;
      }
      const sel = selectedRef.current;
      if (
        sel &&
        legalMoves(g.board, sel[0], sel[1]).some((t) => sameSquare(t, sq))
      ) {
        select(scene, null);
        commitMove({ from: [sel[0], sel[1]], to: [sq[0], sq[1]] });
        return;
      }
      if (piece && piece.side === s.human) {
        select(scene, sq, legalMoves(g.board, sq[0], sq[1]));
        return;
      }
      if (piece) scene.shake(sq);
      select(scene, null);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [commitMove, setupOpen, human]
  );

  // ------------------------------------------------------------ actions
  const humanPlies = game
    ? game.moves.filter((_, i) => (i % 2 === 0 ? "r" : "b") === human).length
    : 0;
  const canUndo = !!game && !game.ended && humanPlies > 0 && !setupOpen;

  const undo = useCallback(() => {
    const s = gameRef.current;
    if (!s || s.ended) return;
    const parity = s.human === "r" ? 0 : 1;
    let i = s.moves.length - 1;
    while (i >= 0 && i % 2 !== parity) i--;
    if (i < 0) return;
    engine.cancel();
    setHinting(false);
    setGame({
      ...s,
      moves: s.moves.slice(0, i),
      turnStartedAt: Date.now(),
      undosUsed: s.undosUsed + 1,
    });
    resync();
  }, [engine, resync, setGame]);

  const hint = useCallback(async () => {
    const s = gameRef.current;
    if (!s || s.ended || hinting) return;
    const { game: g } = replay(s.moves);
    if (g.over || g.turn !== s.human) return;
    setHinting(true);
    try {
      const res = await engine.search(s.moves, {
        level: "expert",
        timeMs: HINT_TIME_MS,
        noise: 0,
      });
      const now = gameRef.current;
      if (!res.move || now?.id !== s.id || now.moves.length !== s.moves.length)
        return;
      setGame({ ...now, hintsUsed: now.hintsUsed + 1 });
      const scene = sceneRef.current;
      await animating.current;
      if (scene) select(scene, res.move.from, [res.move.to]);
      flash(`提示：${notation(g.board, res.move)}`, "yellow");
    } catch (error) {
      if (!(error instanceof EngineCancelledError)) console.error(error);
    } finally {
      setHinting(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, flash, hinting, setGame]);

  const resign = () => {
    const s = gameRef.current;
    if (!s || !confirm("确定认输吗？")) return;
    engine.cancel();
    setGame({
      ...s,
      ended: { result: other(s.human), reason: "resign" },
    });
  };

  const startGame = useCallback(
    (next: AiSettings) => {
      engine.cancel();
      saveAiSettings(next);
      setSettings(next);
      setGame(newAiGame(next));
      setSetupOpen(false);
      setLevelOpen(false);
      setLastInfo(null);
      resync();
    },
    [engine, resync, setGame]
  );

  const restart = () => {
    const s = gameRef.current;
    if (!s) return setSetupOpen(true);
    if (s.moves.length && !over && !confirm("放弃这一局，重新开始？")) return;
    startGame(settingsOf(s));
  };

  const changeLevel = (lv: EngineLevel) => {
    const s = gameRef.current;
    setLevelOpen(false);
    if (!s || s.level === lv) return;
    setGame({ ...s, level: lv });
    saveAiSettings({ ...settingsOf(s), level: lv });
    flash(`换成「${ENGINE_LEVELS[lv].label}」电脑`, "yellow");
  };

  // ------------------------------------------------------------ clocks
  const [, tick] = useState(0);
  const timed = !!game?.timeControl;
  useEffect(() => {
    if (!timed) return;
    const t = setInterval(() => tick((n) => n + 1), 250);
    return () => clearInterval(t);
  }, [timed]);
  useEffect(() => {
    const s = gameRef.current;
    if (!s || !playing || !s.clocks) return;
    const left = aiRemainingMs(s, turn, turn, true);
    if (left !== null && left <= 0) {
      engine.cancel();
      setGame({ ...s, ended: { result: other(turn), reason: "timeout" } });
    }
  });

  // Test hook (dev only): click a board square without raycasting.
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    (window as unknown as { __pg?: unknown }).__pg = {
      click: onSquareClick,
      state: () => {
        const s = gameRef.current;
        const r = replay(s?.moves ?? []);
        return {
          ...s,
          turn: r.game.turn,
          notation: r.game.moves.map((m) => m.notation),
          result: s?.ended?.result ?? r.game.result,
          reason: s?.ended?.reason ?? r.game.reason,
        };
      },
      scene: () => sceneRef.current,
      engine: () => ({ busy: engine.busy }),
    };
  }, [onSquareClick, engine]);

  // ------------------------------------------------------------ render
  const top: Side = computer;
  const bottom: Side = human;
  const tcLabel = game?.timeControl
    ? (AI_TIME_CONTROLS.find(
        (t) =>
          t.value?.initialMs === game.timeControl?.initialMs &&
          t.value?.incrementMs === game.timeControl?.incrementMs
      )?.label ?? "计时")
    : "不计时";

  return (
    <div className="pg-surface relative h-dvh w-full overflow-hidden select-none">
      <BoardView
        orientation={human}
        onReady={onReady}
        onSquareClick={onSquareClick}
        className="absolute inset-0"
      />

      {/* top bar */}
      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 md:p-4">
        <div className="pointer-events-auto flex min-w-0 items-center gap-3">
          <Link
            to="/"
            className="pg-brush shrink-0 text-2xl whitespace-nowrap md:text-4xl"
            style={{ transform: "rotate(-2deg)" }}
          >
            纸上谈兵
          </Link>
          <span className="pg-cute hidden shrink-0 rounded-md bg-white/70 px-2 py-0.5 text-sm text-[var(--pg-red)] sm:inline">
            人机对战
          </span>
          {game && (
            <span className="pg-hand hidden text-lg text-[var(--pg-muted)] lg:inline">
              {ENGINE_LEVELS[game.level].label} · {tcLabel}
              {game.hintsUsed > 0 && ` · 提示 ${game.hintsUsed} 次`}
              {game.undosUsed > 0 && ` · 悔棋 ${game.undosUsed} 次`}
            </span>
          )}
        </div>
        <div className="pointer-events-auto relative flex flex-wrap justify-end gap-2">
          {game && (
            <button
              type="button"
              className="pg-btn"
              data-size="sm"
              data-tone={levelOpen ? "primary" : undefined}
              onClick={() => setLevelOpen((v) => !v)}
            >
              换难度
            </button>
          )}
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
            {classicOnly ? "✓ 经典棋子" : "经典棋子"}
          </button>
          {levelOpen && game && (
            <LevelPicker
              current={game.level}
              onPick={changeLevel}
              onSetup={() => {
                setLevelOpen(false);
                setSetupOpen(true);
              }}
            />
          )}
        </div>
      </header>

      {game && (
        <>
          {/* players */}
          <div className="pointer-events-none absolute top-16 left-3 md:top-20 md:left-4">
            <PlayerCard
              side={top}
              name={`电脑 · ${ENGINE_LEVELS[game.level].label}`}
              sub={thinking ? null : ENGINE_LEVELS[game.level].blurb}
              avatar={<RobotDoodle thinking={thinking} />}
              active={playing && turn === top}
              clock={aiRemainingMs(game, top, turn, playing)}
              thinking={thinking}
            />
          </div>
          <div className="pointer-events-none absolute bottom-14 left-3 md:bottom-6 md:left-4">
            <PlayerCard
              side={bottom}
              name={myName}
              you
              sub={bottom === "r" ? "红方 · 先手" : "黑方 · 后手"}
              avatar={<FaceDoodle side={bottom} />}
              active={playing && turn === bottom}
              clock={aiRemainingMs(game, bottom, turn, playing)}
            />
          </div>

          {/* right column: moves (upper half only, so the board's right
              files stay visible near the bottom) */}
          <aside className="absolute top-20 right-3 bottom-[45%] hidden min-h-48 w-56 flex-col gap-3 md:flex lg:w-64">
            <div
              className="pg-strip flex min-h-0 flex-1 flex-col px-3 py-2"
              style={{ transform: "rotate(1deg)" }}
            >
              <h3 className="pg-hand text-2xl">棋谱</h3>
              <MoveList records={replayed.game.moves} />
              {lastInfo && import.meta.env.DEV && (
                <p className="pg-hand text-sm text-[var(--pg-muted)]">
                  {lastInfo.book
                    ? "电脑：开局库"
                    : `电脑想了 ${lastInfo.depth} 层 · 评估 ${lastInfo.score}`}
                </p>
              )}
            </div>
          </aside>

          {/* actions */}
          {!setupOpen && (
            <div className="absolute right-3 bottom-4 flex flex-wrap justify-end gap-2 md:right-4">
              <button
                type="button"
                className="pg-btn"
                data-size="sm"
                disabled={!canUndo}
                onClick={undo}
              >
                ↶ 悔棋
              </button>
              <button
                type="button"
                className="pg-btn"
                data-size="sm"
                data-tone="green"
                disabled={!playing || turn !== human || hinting}
                onClick={() => void hint()}
              >
                {hinting ? "想想…" : "✎ 提示"}
              </button>
              {playing && (
                <button
                  type="button"
                  className="pg-btn"
                  data-size="sm"
                  data-tone="red"
                  onClick={resign}
                >
                  认输
                </button>
              )}
              <button
                type="button"
                className="pg-btn"
                data-size="sm"
                onClick={restart}
              >
                <span className="md:hidden">重开</span>
                <span className="hidden md:inline">重新开始</span>
              </button>
            </div>
          )}

          {playing && (
            <div className="pg-hand pointer-events-none absolute bottom-3 left-1/2 hidden -translate-x-1/2 text-lg text-[var(--pg-muted)] md:block">
              {turn === human ? (
                game.moves.length === 0 ? (
                  "你先走～"
                ) : (
                  "轮到你了"
                )
              ) : (
                <ThinkingNote />
              )}
            </div>
          )}

          {over && !setupOpen && outcome && (
            <ResultPanel
              title={
                outcome.result === "draw"
                  ? "和棋"
                  : outcome.result === human
                    ? "你赢了！"
                    : "你输了"
              }
              tone={
                outcome.result === "draw"
                  ? "ink"
                  : outcome.result === human
                    ? "red"
                    : "blue"
              }
              detail={`${END_REASON_LABELS[outcome.reason]} · 共 ${Math.ceil(game.moves.length / 2)} 回合 · 对手「电脑 · ${ENGINE_LEVELS[game.level].label}」`}
              canUndo={canUndo && outcome.result !== human}
              onUndo={undo}
              onAgain={() => startGame(settingsOf(game))}
              onSetup={() => setSetupOpen(true)}
            />
          )}
        </>
      )}

      {loaded && setupOpen && (
        <SetupPanel
          initial={game ? settingsOf(game) : settings}
          resumable={!!game && !over}
          onStart={startGame}
          onResume={() => setSetupOpen(false)}
        />
      )}

      {toast && (
        <div
          key={toast.id}
          className="pg-brush pg-sticky pg-pop pointer-events-none absolute top-[38%] left-1/2 z-20 px-10 text-6xl whitespace-nowrap md:text-7xl"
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
    </div>
  );
}

// ---------------------------------------------------------------- pieces of UI

function PlayerCard({
  side,
  name,
  sub,
  avatar,
  active,
  clock,
  you,
  thinking,
}: {
  side: Side;
  name: string;
  sub: string | null;
  avatar: React.ReactNode;
  active: boolean;
  clock: number | null;
  you?: boolean;
  thinking?: boolean;
}) {
  const low = clock !== null && clock < 30_000 && active;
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
        <span className="size-9 shrink-0 md:size-11">{avatar}</span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span
              className="inline-block size-2.5 shrink-0 rounded-full"
              style={{
                background: side === "r" ? "var(--pg-red)" : "var(--pg-blue)",
              }}
            />
            <span className="truncate text-xl md:text-2xl">{name}</span>
            {you && (
              <span className="shrink-0 text-base text-[var(--pg-muted)]">
                （我）
              </span>
            )}
          </div>
          <div className="flex items-end justify-between gap-3">
            <span className="text-base text-[var(--pg-muted)]">
              {thinking ? <ThinkingNote /> : sub}
            </span>
            {clock !== null && (
              <span
                className="pg-cute text-2xl tabular-nums"
                style={{ color: low ? "var(--pg-red)" : undefined }}
              >
                {formatClock(clock)}
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ThinkingNote() {
  return (
    <span className="inline-flex items-center gap-1 text-[var(--pg-ink)]">
      <PencilDoodle />
      电脑思考中…
    </span>
  );
}

function PencilDoodle() {
  return (
    <svg
      viewBox="0 0 32 32"
      className="pg-wiggle inline-block size-6"
      style={{ animationDuration: "0.5s" }}
      aria-hidden
    >
      <path
        d="M6 25 L8.5 18.5 L22 5 Q24.5 3.2 26.6 5.4 Q28.6 7.6 26.8 9.8 L13.3 23.4 Z"
        fill="#ffd43b"
        stroke="var(--pg-ink)"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M6 25 L8.5 18.5 L13.3 23.4 Z"
        fill="#f3d9b1"
        stroke="var(--pg-ink)"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M6 25 L7.2 21.9 L9.1 23.8 Z" fill="var(--pg-ink)" />
      <path d="M20.4 6.7 L25.1 11.4" stroke="var(--pg-ink)" strokeWidth="1.5" />
      <path
        d="M3 29 Q7 27.5 10 28.6 T17 28"
        fill="none"
        stroke="var(--pg-muted)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function RobotDoodle({ thinking }: { thinking: boolean }) {
  return (
    <svg viewBox="0 0 48 48" className="size-full" aria-hidden>
      <path
        d="M24 9 L24.6 4.5"
        stroke="var(--pg-ink)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle
        cx="24.8"
        cy="3.8"
        r="2.3"
        fill={thinking ? "#ff8787" : "#fffdf6"}
        stroke="var(--pg-ink)"
        strokeWidth="1.8"
      />
      <path
        d="M10.5 12.5 Q24 7.8 37.8 11.6 Q41.6 25 38.2 37.5 Q24 41.2 10.2 38.1 Q6.8 25 10.5 12.5 Z"
        fill="#fffdf6"
        stroke="var(--pg-ink)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M6.2 21 Q4.2 25 6.4 29 M41.8 21 Q43.8 25 41.6 29"
        fill="none"
        stroke="var(--pg-ink)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {thinking ? (
        <>
          <path
            d="M15 21.5 Q18 19 21 21.5 M27 21.5 Q30 19 33 21.5"
            fill="none"
            stroke="var(--pg-ink)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M18 31 Q20 29.5 22 31 T26 31 T30 31"
            fill="none"
            stroke="var(--pg-ink)"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </>
      ) : (
        <>
          <circle cx="18" cy="21.5" r="2.6" fill="var(--pg-ink)" />
          <circle cx="30" cy="21.5" r="2.6" fill="var(--pg-ink)" />
          <path
            d="M17.5 29.5 Q24 34 30.5 29.2"
            fill="none"
            stroke="var(--pg-ink)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      )}
      <path
        d="M12.5 26 Q14 27.2 15.5 26 M32.5 26 Q34 27.2 35.5 26"
        fill="none"
        stroke="#ff8787"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FaceDoodle({ side }: { side: Side }) {
  const color = side === "r" ? "var(--pg-red)" : "var(--pg-blue)";
  return (
    <svg viewBox="0 0 48 48" className="size-full" aria-hidden>
      <path
        d="M24 5.5 Q41.5 6.5 42 24 Q41 41.8 24 42.3 Q6.3 41.5 6 24 Q6.8 6.8 24 5.5 Z"
        fill="#fffdf6"
        stroke="var(--pg-ink)"
        strokeWidth="2.2"
      />
      <path
        d="M10 15 Q16 6.5 26 8 Q36 8.5 39.5 17 Q31 12.5 24 15.5 Q16 12.6 10 15 Z"
        fill={color}
        opacity="0.85"
      />
      <circle cx="17.5" cy="23.5" r="2.3" fill="var(--pg-ink)" />
      <circle cx="30.5" cy="23.5" r="2.3" fill="var(--pg-ink)" />
      <path
        d="M17 31 Q24 37 31 30.6"
        fill="none"
        stroke="var(--pg-ink)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoveList({ records }: { records: readonly MoveRecord[] }) {
  const ref = useRef<HTMLOListElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [records.length]);
  const rows = [];
  for (let i = 0; i < records.length; i += 2)
    rows.push(
      <li key={i} className="flex gap-2">
        <span className="w-6 text-right text-base text-[var(--pg-muted)]">
          {i / 2 + 1}.
        </span>
        <span className="text-[var(--pg-red)]">{records[i]!.notation}</span>
        <span className="text-[var(--pg-blue)]">
          {records[i + 1]?.notation ?? ""}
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

function LevelPicker({
  current,
  onPick,
  onSetup,
}: {
  current: EngineLevel;
  onPick: (level: EngineLevel) => void;
  onSetup: () => void;
}) {
  return (
    <div
      className="pg-card pg-hand absolute top-full right-0 z-30 mt-2 w-64 p-3 text-lg"
      style={{ transform: "rotate(-0.8deg)" }}
    >
      <p className="text-[var(--pg-muted)]">电脑的难度（马上生效）</p>
      <div className="mt-2 grid gap-1.5">
        {ENGINE_LEVEL_ORDER.map((lv) => (
          <button
            key={lv}
            type="button"
            className="pg-btn !justify-between"
            data-size="sm"
            data-tone={lv === current ? "primary" : undefined}
            onClick={() => onPick(lv)}
          >
            <span>
              {lv === current ? "✓ " : ""}
              {ENGINE_LEVELS[lv].label}
            </span>
            <span className="text-sm text-[var(--pg-muted)]">
              {ENGINE_LEVELS[lv].blurb}
            </span>
          </button>
        ))}
      </div>
      <button
        type="button"
        className="mt-2 text-base text-[var(--pg-muted)] underline"
        onClick={onSetup}
      >
        重新设置对局…
      </button>
    </div>
  );
}

function SetupPanel({
  initial,
  resumable,
  onStart,
  onResume,
}: {
  initial: AiSettings;
  resumable: boolean;
  onStart: (s: AiSettings) => void;
  onResume: () => void;
}) {
  const [level, setLevel] = useState(initial.level);
  const [side, setSide] = useState(initial.side);
  const [tcIndex, setTcIndex] = useState(() =>
    Math.max(
      0,
      AI_TIME_CONTROLS.findIndex(
        (t) =>
          (t.value === null && initial.timeControl === null) ||
          (t.value?.initialMs === initial.timeControl?.initialMs &&
            t.value?.incrementMs === initial.timeControl?.incrementMs)
      )
    )
  );
  return (
    <div className="absolute inset-0 z-10 grid place-items-center overflow-y-auto bg-[rgb(60_50_40/0.18)] p-4">
      <div
        className="pg-card pg-tape w-full max-w-lg p-5 md:p-6"
        style={{ transform: "rotate(-1deg)" }}
      >
        <div className="flex items-center gap-3">
          <span className="size-14 shrink-0">
            <RobotDoodle thinking={false} />
          </span>
          <div>
            <h2 className="pg-brush text-4xl md:text-5xl">人机对战</h2>
            <p className="pg-hand text-lg text-[var(--pg-muted)]">
              和纸上的小电脑杀一盘，随时悔棋、要提示。
            </p>
          </div>
        </div>

        <div className="pg-hand mt-4 space-y-4 text-xl">
          <div>
            <span className="text-[var(--pg-muted)]">难度</span>
            <div className="mt-1.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {ENGINE_LEVEL_ORDER.map((lv) => (
                <button
                  key={lv}
                  type="button"
                  className="pg-btn flex-col !gap-0 !py-1.5"
                  data-tone={level === lv ? "primary" : undefined}
                  onClick={() => setLevel(lv)}
                >
                  <span className="text-xl">
                    {level === lv ? "✓ " : ""}
                    {ENGINE_LEVELS[lv].label}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-1 text-lg text-[var(--pg-muted)]">
              「{ENGINE_LEVELS[level].label}」：{ENGINE_LEVELS[level].blurb}
            </p>
          </div>
          <Row label="执子">
            {(
              [
                ["r", "执红先手"],
                ["b", "执黑后手"],
                ["random", "随机"],
              ] as const
            ).map(([v, label]) => (
              <Choice key={v} active={side === v} onClick={() => setSide(v)}>
                {label}
              </Choice>
            ))}
          </Row>
          <Row label="计时">
            {AI_TIME_CONTROLS.map((t, i) => (
              <Choice
                key={t.label}
                active={tcIndex === i}
                onClick={() => setTcIndex(i)}
              >
                {t.label}
              </Choice>
            ))}
          </Row>
        </div>

        <button
          type="button"
          className="pg-btn mt-5 w-full"
          data-tone="primary"
          data-size="lg"
          onClick={() =>
            onStart({
              level,
              side,
              timeControl: AI_TIME_CONTROLS[tcIndex]!.value,
            })
          }
        >
          开局！
        </button>
        <div className="mt-3 flex justify-center gap-3">
          {resumable && (
            <button
              type="button"
              className="pg-btn"
              data-size="sm"
              onClick={onResume}
            >
              继续刚才那局
            </button>
          )}
          <Link to="/" className="pg-btn" data-size="sm">
            回大厅
          </Link>
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="w-12 text-[var(--pg-muted)]">{label}</span>
      {children}
    </div>
  );
}

function Choice({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      className="pg-btn"
      data-size="sm"
      data-tone={active ? "primary" : undefined}
      onClick={onClick}
    >
      {active ? "✓ " : ""}
      {children}
    </button>
  );
}

function ResultPanel({
  title,
  tone,
  detail,
  canUndo,
  onUndo,
  onAgain,
  onSetup,
}: {
  title: string;
  tone: "red" | "blue" | "ink";
  detail: string;
  canUndo: boolean;
  onUndo: () => void;
  onAgain: () => void;
  onSetup: () => void;
}) {
  return (
    <div className="absolute inset-0 z-10 grid place-items-center bg-[rgb(60_50_40/0.18)] p-4">
      <div
        className="pg-card pg-tape w-full max-w-md p-6 text-center"
        style={{ transform: "rotate(1deg)" }}
      >
        <h2
          className="pg-brush text-6xl"
          style={{ color: `var(--pg-${tone})` }}
        >
          {title}
        </h2>
        <p className="pg-hand mt-2 text-xl">{detail}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className="pg-btn"
            data-tone="primary"
            data-size="lg"
            onClick={onAgain}
          >
            再来一局
          </button>
          {canUndo && (
            <button type="button" className="pg-btn" onClick={onUndo}>
              ↶ 悔一步
            </button>
          )}
        </div>
        <div className="mt-3 flex justify-center gap-3">
          <button
            type="button"
            className="pg-btn"
            data-size="sm"
            onClick={onSetup}
          >
            换个设置
          </button>
          <Link to="/" className="pg-btn" data-size="sm">
            回大厅
          </Link>
        </div>
      </div>
    </div>
  );
}

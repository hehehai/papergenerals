import {
  type EndReason,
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
  type PieceType,
  type Side,
  type Square,
  sameSquare,
} from "@papergenerals/game";
import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Cloud,
  DoodleButton,
  DoodleCard,
  DoodleSegmented,
  RoughBox,
  Star,
  Sun,
  Underline,
  Whale,
} from "@/components/doodle";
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
  type SideChoice,
} from "@/game/ai-game";
import {
  moveSounds,
  movingPieceOf,
  playCue,
  resultCue,
  useClockTick,
  useCueOnChange,
  useGameAudio,
  useVoicePreset,
} from "@/game/audio";
import type { BoardScene, Designs } from "@/game/board-scene";
import { EngineCancelledError, EngineClient } from "@/game/engine-client";
import { getGuestIdentity } from "@/game/guest";
import { replay } from "@/game/replay";
import { useMyDesigns } from "@/game/use-my-designs";
import { authClient } from "@/lib/auth-client";
import { boardInset } from "./board-insets";
import { BoardView } from "./board-view";
import {
  capturesBy,
  CheckHintNote,
  CheckNote,
  HudHeadline,
  HudToast,
  MobileDock,
  MoreMenu,
  MoveStrip,
  PencilWiggle,
  PlayerHud,
  roundOf,
  SIDE_LABEL,
  tcLabel,
  useFirstCheckHint,
  useToast,
  useWideLayout,
} from "./game-hud";
import { PieceCharacter } from "./piece-character";
import { ResultPanel, reasonTextFor, verdictFor } from "./result-panel";
import { SoundButton } from "./sound-settings";

/** The computer never answers faster than this (feels less robotic). */
const MIN_THINK_MS = 450;
const HINT_TIME_MS = 1200;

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
  const [toast, showToast] = useToast();
  const flash = useCallback(
    (text: string) => showToast(text),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [resultPeek, setResultPeek] = useState(false);
  const wide = useWideLayout();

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

  // ------------------------------------------------------------ sounds
  useGameAudio(playing);
  const voiceOf = useVoicePreset(designs, human);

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
      const piece = movingPieceOf(g);
      animating.current = animating.current.then(() => {
        const land =
          piece && moveSounds(piece, voiceOf(piece.side, piece.type));
        return scene
          ? scene.playMove(move.from, move.to, land ?? undefined)
          : land?.();
      });
      return true;
    },
    [setGame, voiceOf]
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
        flash("电脑走神了，点「重新开始」或刷新试试");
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
        if (piece?.side === s.human) {
          scene.shake(sq);
          playCue("invalid");
        }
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
        playCue("select");
        return;
      }
      if (piece) {
        scene.shake(sq);
        playCue("invalid");
      }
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
      flash(`提示：${notation(g.board, res.move)}`);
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
      clocks: settledClocks(s),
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
      setResultPeek(false);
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
    flash(`换成「${ENGINE_LEVELS[lv].label}」电脑`);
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
      setGame({
        ...s,
        clocks: settledClocks(s),
        ended: { result: other(turn), reason: "timeout" },
      });
    }
  });

  // Result jingle (not for a finished game found on load) and my clock.
  useCueOnChange(
    !loaded
      ? undefined
      : game && outcome
        ? `${game.id}:${outcome.result}`
        : null,
    outcome && game ? resultCue(outcome.result, game.human) : null,
    animating
  );
  useClockTick(
    game ? aiRemainingMs(game, human, turn, playing) : null,
    playing && turn === human
  );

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
  const records = replayed.game.moves;
  const caps = capturesBy(records);
  const last = records[records.length - 1];
  const inCheck = playing && !!last?.check;
  const checkHint = useFirstCheckHint(inCheck && turn === human);
  const tcText = game?.timeControl
    ? (AI_TIME_CONTROLS.find(
        (t) =>
          t.value?.initialMs === game.timeControl?.initialMs &&
          t.value?.incrementMs === game.timeControl?.incrementMs
      )?.label ?? tcLabel(game.timeControl))
    : "不计时";
  const levelLabel = ENGINE_LEVELS[level].label;
  const headline = !playing
    ? "对局结束"
    : turn === human
      ? `${records.length === 0 ? "你先走" : "轮到你了"} · ${SIDE_LABEL[turn]}走棋`
      : `电脑思考中 · ${SIDE_LABEL[turn]}走棋`;
  const sub = `第 ${roundOf(records.length)} 回合 · 人机 · ${levelLabel} · ${tcText}`;

  const cards = (compact: boolean) =>
    game
      ? {
          top: (
            <PlayerHud
              active={playing && turn === top}
              avatar={<RobotDoodle thinking={thinking} />}
              captured={caps[top]}
              className={compact ? "min-w-0 flex-1" : undefined}
              clock={aiRemainingMs(game, top, turn, playing)}
              compact={compact}
              meta={levelLabel}
              name="电脑"
              side={top}
              status={
                thinking ? (
                  <>
                    <PencilWiggle /> 思考中…
                  </>
                ) : null
              }
            />
          ),
          bottom: (
            <PlayerHud
              active={playing && turn === bottom}
              captured={caps[bottom]}
              className={compact ? undefined : "mt-auto"}
              clock={aiRemainingMs(game, bottom, turn, playing)}
              compact={compact}
              meta={bottom === "r" ? "先手" : "后手"}
              name={myName}
              side={bottom}
              status={playing && turn === bottom ? "该你了" : null}
              you
            />
          ),
        }
      : null;

  const actions = (size: "xs" | "sm") =>
    game && !setupOpen ? (
      <>
        <DoodleButton disabled={!canUndo} onClick={undo} size={size}>
          ↶ 悔棋
        </DoodleButton>
        <DoodleButton
          disabled={!playing || turn !== human || hinting}
          onClick={() => void hint()}
          size={size}
          tone="green"
        >
          {hinting ? "想想…" : "✎ 提示"}
        </DoodleButton>
        {playing && (
          <DoodleButton onClick={resign} size={size} tone="red">
            认输
          </DoodleButton>
        )}
      </>
    ) : null;

  const tools = (block: boolean) => (
    <>
      <DoodleButton block={block} onClick={restart} size="xs">
        重新开始
      </DoodleButton>
      <DoodleButton
        block={block}
        onClick={() => sceneRef.current?.resetView()}
        size="xs"
      >
        ◎ 视角
      </DoodleButton>
      <DoodleButton
        block={block}
        onClick={() => setClassicOnly((v) => !v)}
        size="xs"
        tone={classicOnly ? "green" : "plain"}
      >
        {classicOnly ? "✓ 只看经典棋子" : "只看经典棋子"}
      </DoodleButton>
    </>
  );

  const strip = (compact: boolean) => (
    <MoveStrip
      className={compact ? "flex-1" : "max-h-[480px] min-h-[120px] flex-1"}
      ongoing={playing}
      records={records}
      title={!compact}
    />
  );

  const showHud = !!game && !setupOpen && (!over || resultPeek);
  const c = cards(!wide);

  return (
    <div className="paper-grid relative h-dvh w-full overflow-hidden select-none">
      <BoardView
        className="absolute inset-0"
        game
        hint={showHud && playing}
        onReady={onReady}
        onSquareClick={onSquareClick}
        orientation={human}
      />

      {showHud && c && wide && (
        <>
          <HudHeadline
            className="absolute top-3 left-1/2 -translate-x-1/2"
            sub={sub}
            title={headline}
          />
          <div
            className="pointer-events-none absolute inset-y-0 left-0 flex w-[280px] flex-col gap-4 py-4 pl-4"
            {...boardInset("left")}
          >
            {c.top}
            {strip(false)}
            {lastInfo && import.meta.env.DEV && (
              <p className="-mt-2 pl-2 font-hand text-[14px] text-faint">
                {lastInfo.book
                  ? "电脑：开局库"
                  : `电脑想了 ${lastInfo.depth} 层 · 评估 ${lastInfo.score}`}
              </p>
            )}
            <div className="pointer-events-auto flex flex-wrap gap-2 pl-1">
              {actions("sm")}
            </div>
            {c.bottom}
          </div>
          <div
            className="pointer-events-auto absolute top-4 right-4 flex max-w-[300px] flex-wrap justify-end gap-1.5"
            {...boardInset("top")}
          >
            <DoodleButton render={<Link to="/" />} size="xs" tone="ghost">
              ← 大厅
            </DoodleButton>
            <div className="relative">
              <DoodleButton
                onClick={() => setLevelOpen((v) => !v)}
                size="xs"
                tone={levelOpen ? "yellow" : "plain"}
              >
                换难度
              </DoodleButton>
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
            {tools(false)}
            <SoundButton />
          </div>
        </>
      )}

      {showHud && c && !wide && (
        <>
          <div
            className="pointer-events-none absolute inset-x-0 top-0 flex flex-col gap-1.5 p-2.5"
            {...boardInset("top")}
          >
            <div className="flex items-start gap-2">
              {c.top}
              <div className="flex flex-col gap-1.5 pt-1">
                <SoundButton />
                <MoreMenu>
                  <DoodleButton block render={<Link to="/" />} size="xs">
                    ← 回大厅
                  </DoodleButton>
                  <DoodleButton
                    block
                    onClick={() => setLevelOpen(true)}
                    size="xs"
                  >
                    换难度
                  </DoodleButton>
                  {tools(true)}
                </MoreMenu>
              </div>
            </div>
            <HudHeadline className="mt-1" sub={sub} title={headline} />
          </div>
          {levelOpen && game && (
            <div className="absolute top-[140px] right-3 z-40">
              <LevelPicker
                current={game.level}
                onPick={changeLevel}
                onSetup={() => {
                  setLevelOpen(false);
                  setSetupOpen(true);
                }}
              />
            </div>
          )}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-2 p-2.5 pb-[max(env(safe-area-inset-bottom),10px)]"
            {...boardInset("bottom")}
          >
            {c.bottom}
            <MobileDock actions={actions("xs")} moves={strip(true)} />
          </div>
        </>
      )}

      {showHud && (
        <>
          {inCheck && (
            <CheckNote at={turn === human ? "bottom" : "top"} compact={!wide} />
          )}
          {checkHint && <CheckHintNote compact={!wide} />}
          {toast && <HudToast key={toast.id} text={toast.text} />}
        </>
      )}

      {game && over && !setupOpen && outcome && (
        <AiResult
          canUndo={canUndo && outcome.result !== human}
          game={game}
          lastPiece={(() => {
            if (!last) return null;
            const p = replayed.game.board[last.to[1]]?.[last.to[0]];
            return p ? { type: p.type, side: p.side } : null;
          })()}
          onAgain={() => startGame(settingsOf(game))}
          onPeekChange={setResultPeek}
          onSetup={() => setSetupOpen(true)}
          onUndo={() => {
            setResultPeek(false);
            undo();
          }}
          outcome={outcome}
          peek={resultPeek}
          records={records}
        />
      )}

      {loaded && setupOpen && (
        <SetupPage
          initial={game ? settingsOf(game) : settings}
          onResume={() => setSetupOpen(false)}
          onStart={startGame}
          resumable={!!game && !over}
        />
      )}
    </div>
  );
}

/** Clocks with the running turn's time taken off (the game just ended). */
function settledClocks(s: AiGameState): AiGameState["clocks"] {
  if (!s.clocks) return null;
  const turn: Side = s.moves.length % 2 === 0 ? "r" : "b";
  return {
    ...s.clocks,
    [turn]: Math.max(0, s.clocks[turn] - (Date.now() - s.turnStartedAt)),
  };
}

/** Exact thinking time of a timed game, from its clocks. */
function aiDuration(s: AiGameState) {
  const tc = s.timeControl;
  if (!tc || !s.clocks) return null;
  const n = s.moves.length;
  const used = (side: Side) =>
    tc.initialMs +
    (side === "r" ? Math.ceil(n / 2) : Math.floor(n / 2)) * tc.incrementMs -
    s.clocks![side];
  const total = used("r") + used("b");
  return total > 0 ? total : null;
}

// ---------------------------------------------------------------- pieces of UI

function AiResult({
  game,
  outcome,
  records,
  lastPiece,
  canUndo,
  onUndo,
  onAgain,
  onSetup,
  peek,
  onPeekChange,
}: {
  game: AiGameState;
  outcome: { result: "r" | "b" | "draw"; reason: EndReason };
  records: readonly MoveRecord[];
  lastPiece: { type: PieceType; side: Side } | null;
  canUndo: boolean;
  onUndo: () => void;
  onAgain: () => void;
  onSetup: () => void;
  peek: boolean;
  onPeekChange: (peek: boolean) => void;
}) {
  const verdict = verdictFor(outcome.result, game.human);
  const level = ENGINE_LEVELS[game.level].label;
  const tc = game.timeControl
    ? (AI_TIME_CONTROLS.find(
        (t) =>
          t.value?.initialMs === game.timeControl?.initialMs &&
          t.value?.incrementMs === game.timeControl?.incrementMs
      )?.label ?? tcLabel(game.timeControl))
    : "不计时";
  const url = `${location.origin}/ai`; // client-only route
  const extra: string[] = [];
  if (game.hintsUsed) extra.push(`用了 ${game.hintsUsed} 次提示`);
  if (game.undosUsed) extra.push(`悔了 ${game.undosUsed} 步棋`);
  return (
    <ResultPanel
      durationMs={aiDuration(game)}
      extra={
        <>
          {canUndo && (
            <DoodleButton onClick={onUndo} size="sm">
              ↶ 悔一步
            </DoodleButton>
          )}
          <DoodleButton onClick={onSetup} size="sm">
            换个设置
          </DoodleButton>
        </>
      }
      lastPiece={lastPiece}
      modeText={`人机 · ${level} · ${tc}`}
      onPeekChange={onPeekChange}
      peek={peek}
      primary={
        <DoodleButton onClick={onAgain} size="lg" tone="red">
          再来一局
        </DoodleButton>
      }
      reason={outcome.reason}
      reasonText={reasonTextFor(outcome.reason, verdict, END_REASON_LABELS)}
      records={records}
      share={{
        title: "纸上谈兵 · 人机对战",
        text:
          verdict === "win"
            ? `我在纸上谈兵赢了「${level}」电脑！你也来试试：`
            : verdict === "draw"
              ? `我和纸上谈兵的「${level}」电脑下成了和棋，你也来试试：`
              : `纸上谈兵的「${level}」电脑有点厉害，你也来试试：`,
        url,
      }}
      summaryExtra={extra}
      verdict={verdict}
      viewer={game.human}
      winner={outcome.result === "draw" ? null : outcome.result}
    />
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
    <DoodleCard
      className="absolute top-full right-0 z-30 mt-2 w-64 p-3"
      rotate={-0.8}
      tone="white"
    >
      <p className="font-hand text-[18px] text-faint">电脑的难度（马上生效）</p>
      <div className="mt-2 grid gap-1.5">
        {ENGINE_LEVEL_ORDER.map((lv) => (
          <DoodleButton
            align="start"
            block
            hint={ENGINE_LEVELS[lv].blurb}
            key={lv}
            onClick={() => onPick(lv)}
            size="xs"
            tone={lv === current ? "yellow" : "plain"}
          >
            {lv === current ? "✓ " : ""}
            {ENGINE_LEVELS[lv].label}
          </DoodleButton>
        ))}
      </div>
      <button
        className="mt-2 font-hand text-[18px] text-pencil underline"
        onClick={onSetup}
        type="button"
      >
        重新设置对局…
      </button>
    </DoodleCard>
  );
}

const SIDE_OPTIONS = [
  { value: "r", label: "执红先手" },
  { value: "b", label: "执黑后手" },
  { value: "random", label: "随机" },
] as const;

function SetupPage({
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
  const [side, setSide] = useState<SideChoice>(initial.side);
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
  const mySide: Side | null = side === "random" ? null : side;
  return (
    <div
      className="absolute inset-0 z-30 overflow-y-auto bg-[rgb(244_239_227/0.9)]"
      data-testid="ai-setup"
    >
      <Sun
        animate="spin"
        className="pointer-events-none absolute top-4 right-6 hidden w-24 lg:block"
      />
      <Cloud className="pointer-events-none absolute top-10 right-40 hidden w-24 lg:block" />
      <Whale
        animate="bob"
        className="pointer-events-none absolute right-8 bottom-6 hidden w-36 lg:block"
      />
      <div className="relative mx-auto max-w-[960px] px-4 pt-4 pb-10 lg:pt-10">
        <header className="flex flex-wrap items-center gap-x-8 gap-y-1">
          <Link
            className="font-hand text-[22px] text-ink-soft hover:text-ink"
            to="/"
          >
            ← 返回大厅
          </Link>
          <h1 className="font-brush text-[42px] leading-tight text-ink lg:text-[60px]">
            <Underline color="#3c4fae" seed={4}>
              人机对战
            </Underline>
          </h1>
          <p className="font-hand text-[20px] text-faint lg:text-[24px]">
            和纸上的小电脑杀一盘，随时悔棋、要提示
          </p>
          <div className="ml-auto">
            <SoundButton />
          </div>
        </header>

        <DoodleCard
          className="mt-6 px-5 pt-5 pb-6 lg:mt-8 lg:px-8"
          tape="top-left"
        >
          {/* who plays whom */}
          <div className="flex items-center justify-center gap-4 lg:gap-8">
            <div className="flex flex-col items-center">
              {mySide ? (
                <PieceCharacter side={mySide} size={88} type="K" />
              ) : (
                <span className="grid size-[88px] place-items-center font-brush text-[56px] text-faint">
                  ?
                </span>
              )}
              <span className="font-cute text-[16px] text-ink-soft">
                你 · {mySide ? SIDE_LABEL[mySide] : "随机"}
              </span>
            </div>
            <span className="font-brush text-[48px] text-ink">对</span>
            <div className="flex flex-col items-center">
              <span className="size-[88px] p-2">
                <RobotDoodle thinking={false} />
              </span>
              <span className="font-cute text-[16px] text-ink-soft">
                电脑 · {ENGINE_LEVELS[level].label}
              </span>
            </div>
          </div>

          <h2 className="mt-4 font-hand text-[24px] text-ink-soft">难度</h2>
          <div
            aria-label="难度"
            className="mt-2 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4"
            role="radiogroup"
          >
            {ENGINE_LEVEL_ORDER.map((lv, i) => {
              const on = lv === level;
              return (
                <button
                  aria-checked={on}
                  className="dd-focus relative isolate flex flex-col items-start px-4 pt-3 pb-3 text-left transition-transform hover:-rotate-1"
                  key={lv}
                  onClick={() => setLevel(lv)}
                  role="radio"
                  type="button"
                >
                  <RoughBox
                    bg={on ? "#fff4d4" : "#fffdf6"}
                    fill={on ? "#f3c24a" : undefined}
                    hachureGap={8}
                    shadow={on}
                    stroke={on ? "#8a6a10" : "#9a93a0"}
                    strokeWidth={on ? 2.4 : 1.5}
                  />
                  <span className="flex w-full items-center justify-between">
                    <span className="font-cute text-[22px] text-ink">
                      {on ? "✓ " : ""}
                      {ENGINE_LEVELS[lv].label}
                    </span>
                    <span className="flex">
                      {Array.from({ length: i + 1 }, (_, k) => (
                        <Star className="w-4" key={k} />
                      ))}
                    </span>
                  </span>
                  <span className="mt-1 font-hand text-[17px] leading-snug text-pencil">
                    {ENGINE_LEVELS[lv].blurb}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div>
              <h2 className="font-hand text-[24px] text-ink-soft">执子</h2>
              <DoodleSegmented
                aria-label="执子"
                className="mt-2"
                onValueChange={(v) => setSide(v)}
                options={SIDE_OPTIONS.map((o) => ({ ...o }))}
                tone="red"
                value={side}
                variant="circle"
              />
            </div>
            <div>
              <h2 className="font-hand text-[24px] text-ink-soft">计时</h2>
              <DoodleSegmented
                aria-label="计时"
                className="mt-2"
                onValueChange={(v) => setTcIndex(Number(v))}
                options={AI_TIME_CONTROLS.map((t, i) => ({
                  value: String(i),
                  label: t.label,
                }))}
                tone="red"
                value={String(tcIndex)}
                variant="circle"
              />
            </div>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <DoodleButton
              className="min-w-[220px] flex-1"
              onClick={() =>
                onStart({
                  level,
                  side,
                  timeControl: AI_TIME_CONTROLS[tcIndex]!.value,
                })
              }
              size="lg"
              tone="red"
            >
              开局！
            </DoodleButton>
            {resumable && (
              <DoodleButton onClick={onResume} size="md" tone="blue">
                继续刚才那局
              </DoodleButton>
            )}
            <DoodleButton render={<Link to="/" />} size="md">
              回大厅
            </DoodleButton>
          </div>
        </DoodleCard>
      </div>
    </div>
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

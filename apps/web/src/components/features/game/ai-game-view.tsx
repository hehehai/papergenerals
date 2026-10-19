import {
  type AvatarConfig,
  type EndReason,
  ENGINE_LEVEL_ORDER,
  ENGINE_LEVELS,
  type EngineLevel,
  type Move,
  type MoveRecord,
  other,
  DEFAULT_SET,
  DEFAULT_VARIANT,
  type PieceType,
  type PromotionPieceType,
  ROBOT_AVATAR,
  type Side,
  type Square,
  sameSquare,
  type Variant,
  variantOf,
} from "@papergenerals/game";
import { getRouteApi } from "@tanstack/react-router";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useIntlayer } from "react-intlayer";
import {
  Cloud,
  DoodleButton,
  DoodleCard,
  DoodleSegmented,
  PgAvatar,
  RoughBox,
  Star,
  Sun,
  TONES,
  Underline,
  Whale,
} from "@/components/doodle";
import {
  AI_TIME_CONTROLS,
  type AiGameState,
  type AiSettings,
  aiGameOver,
  aiRemainingMs,
  clearAiGame,
  loadAiGame,
  loadAiSettings,
  newAiGame,
  pausedAiGame,
  saveAiGame,
  saveAiSettings,
  settingsOf,
  type SideChoice,
  unfinishedAiGames,
} from "@/game/ai-game";
import {
  moveSounds,
  movingPieceOf,
  playCue,
  resultCue,
  useCueOnChange,
  useGameAudio,
  useVoicePreset,
} from "@/game/audio";
import type { BoardScene, Designs } from "@/game/board-scene";
import { EngineCancelledError, EngineClient } from "@/game/engine-client";
import { useMyAvatar } from "@/game/avatar/use-my-avatar";
import { GameVariantProvider } from "@/game/game-variant";
import { useGameWords } from "@/game/game-words";
import { getGuestIdentity } from "@/game/guest";
import { hasGraduated } from "@/game/learn/progress";
import { replay } from "@/game/replay";
import { checkSquare, ReplayCache } from "@/game/replay-cache";
import { useMyDesigns } from "@/game/use-my-designs";
import { authClient } from "@/lib/auth-client";
import { useLocalizedPath } from "@/lib/i18n";
import { cn } from "@/lib/utils";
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
  useFirstCheckHint,
  useToast,
  useWideLayout,
} from "./game-hud";
import { PieceCharacter } from "./piece-character";
import { PromotionPicker } from "./promotion-picker";
import { VariantCards, VariantIcon } from "./variant-ui";
import { ResultPanel, type ResultPlayer, verdictFor } from "./result-panel";
import { SoundButton } from "./sound-settings";
import { testHooks } from "@/lib/test-hooks";

/** The computer never answers faster than this (feels less robotic). */
const MIN_THINK_MS = 450;
const HINT_TIME_MS = 1200;

const aiRoute = getRouteApi("/{-$locale}/ai");

/** Engine level names and blurbs in the page's language. */
function useLevelText(): Record<EngineLevel, { label: string; blurb: string }> {
  const { levels } = useIntlayer("ai-game");
  return useMemo(
    () => ({
      novice: {
        label: levels.novice.label.value,
        blurb: levels.novice.blurb.value,
      },
      normal: {
        label: levels.normal.label.value,
        blurb: levels.normal.blurb.value,
      },
      expert: {
        label: levels.expert.label.value,
        blurb: levels.expert.blurb.value,
      },
      master: {
        label: levels.master.label.value,
        blurb: levels.master.blurb.value,
      },
    }),
    [levels]
  );
}

export function AiGameView() {
  // ------------------------------------------------------------ state
  const [game, setGameState] = useState<AiGameState | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [setupOpen, setSetupOpen] = useState(false);
  const [settings, setSettings] = useState<AiSettings>(() => ({
    variant: DEFAULT_VARIANT,
    level: "normal",
    side: "r",
    timeControl: null,
  }));
  const gameRef = useRef<AiGameState | null>(null);
  const setGame = useCallback((g: AiGameState) => {
    gameRef.current = g;
    setGameState(g);
    saveAiGame(g);
  }, []);

  const engine = useMemo(() => new EngineClient(), []);
  useEffect(() => () => engine.dispose(), [engine]);

  // The game on screen follows `?play=<variant>` (see routes/ai.tsx): set
  // when a game starts or is continued, so a refresh comes back to it; no
  // `play` (links from the header, home page, menus) = the setup page.
  const { play } = aiRoute.useSearch();
  const navigate = useLocalizedNavigate();
  const showGame = useCallback(
    (v: Variant | null) =>
      navigate({ to: "/ai", search: v ? { play: v } : {}, replace: true }),
    [navigate]
  );
  /** Save the game on screen with its clock stopped (it is left for now). */
  const leaveGame = useCallback(() => {
    const s = gameRef.current;
    if (s && !aiGameOver(s)) setGame(pausedAiGame(s));
  }, [setGame]);

  const [thinking, setThinking] = useState(false);
  const [hinting, setHinting] = useState(false);
  const [levelOpen, setLevelOpen] = useState(false);
  const [newGameOpen, setNewGameOpen] = useState(false);
  const [classicOnly, setClassicOnly] = useState(false);
  const [lastInfo, setLastInfo] = useState<{
    depth: number;
    score: number;
    book: boolean;
  } | null>(null);
  const [toast, showToast] = useToast();
  const t = useIntlayer("ai-game");
  // 棋种 of the game on screen (the setup's choice before one starts).
  const variant = game ? variantOf(game) : settings.variant;
  const words = useGameWords(variant);
  const levelText = useLevelText();
  // Read inside callbacks (hint / level toasts) without re-creating them.
  const textRef = useRef({ t, words, levelText });
  textRef.current = { t, words, levelText };
  const flash = useCallback(
    (text: string) => showToast(text),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );
  const [resultPeek, setResultPeek] = useState(false);
  const wide = useWideLayout();

  // Incremental: committing a move plays one move, not the whole game.
  const cache = useMemo(() => new ReplayCache(), []);
  const replayed = useMemo(
    () => cache.get(game?.moves ?? [], variant),
    [cache, game?.moves, variant]
  );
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
  const [guestName, setGuestName] = useState<string>(t.you.value);
  useEffect(() => setGuestName(getGuestIdentity().name), []);
  const myName = session?.user?.name || guestName;
  const { avatar: myAvatar } = useMyAvatar();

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
    const s = gameRef.current;
    const moves = s?.moves ?? [];
    // The page is switching games: the new scene syncs when it is ready.
    if (s && scene.variant !== variantOf(s)) return;
    const { game: g, lost } = cache.get(
      moves,
      s ? variantOf(s) : scene.variant
    );
    scene.setPosition(g.board, lost);
    scene.clearTrails();
    scene.setCheck(checkSquare(g));
    const last = moves[moves.length - 1];
    if (last)
      scene.markLastMove(last.from, last.to, moves.length % 2 ? "r" : "b");
    scene.setSelection(null);
    selectedRef.current = null;
  }, [cache]);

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
      const variant = variantOf(s);
      const { game: before } = cache.get(s.moves, variant);
      if (before.over) return false;
      const mover = before.turn;
      const stored: Move = {
        from: [move.from[0], move.from[1]],
        to: [move.to[0], move.to[1]],
        ...(move.promotion && { promotion: move.promotion }),
      };
      const next = [...s.moves, stored];
      // An illegal move is not played: the cache stays at s.moves.
      const { game: g, records } = cache.get(next, variant);
      if (records.length !== next.length) return false;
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
        moves: next,
        clocks,
        turnStartedAt: now,
      });
      selectedRef.current = null;
      const scene = sceneRef.current;
      const piece = movingPieceOf(g);
      // Chess: the board after the move (castling rook, en passant,
      // promotion) and the king to ring; boards are replaced, not mutated.
      const board = variant === "chess" ? g.board : undefined;
      const check = checkSquare(g);
      animating.current = animating.current.then(async () => {
        const land =
          piece && moveSounds(piece, voiceOf(piece.side, piece.type));
        if (!scene) return land?.();
        scene.setCheck(null);
        await scene.playMove(move.from, move.to, land ?? undefined, board);
        scene.setCheck(check);
      });
      return true;
    },
    [setGame, voiceOf, cache]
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
      .search(
        variantOf(s),
        moves,
        timeMs === undefined ? { level } : { level, timeMs }
      )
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
        flash(textRef.current.t.engineFailed.value);
      });
    return () => {
      cancelled = true;
      engine.cancel();
      setThinking(false);
    };
  }, [computerToMove, moves, level, computer, engine, commitMove, flash]);

  // ------------------------------------------------------------ input
  // Chess: a pawn move to the last rank waits for 后 / 车 / 象 / 马.
  const [promo, setPromo] = useState<{
    from: Square;
    to: Square;
    ply: number;
  } | null>(null);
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
      const { game: g } = cache.get(s.moves, variantOf(s));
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
      if (sel && g.legalTargets(sel).some((t) => sameSquare(t, sq))) {
        if (g.needsPromotion(sel, sq)) {
          setPromo({ from: sel, to: sq, ply: s.moves.length });
          return;
        }
        select(scene, null);
        commitMove({ from: [sel[0], sel[1]], to: [sq[0], sq[1]] });
        return;
      }
      if (piece && piece.side === s.human) {
        select(scene, sq, g.legalTargets(sq));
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
    [commitMove, setupOpen, human, cache]
  );

  const pickPromotion = useCallback(
    (type: PromotionPieceType | null) => {
      const p = promo;
      setPromo(null);
      const scene = sceneRef.current;
      if (scene) {
        selectedRef.current = null;
        scene.setSelection(null);
      }
      const s = gameRef.current;
      if (!p || !type || !s || s.moves.length !== p.ply) return;
      commitMove({ from: p.from, to: p.to, promotion: type });
    },
    [promo, commitMove]
  );
  const cancelPromotion = useCallback(
    () => pickPromotion(null),
    [pickPromotion]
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
    setPromo(null);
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
    const variant = variantOf(s);
    const { game: g } = replay(s.moves, variant);
    if (g.over || g.turn !== s.human) return;
    setHinting(true);
    try {
      const res = await engine.search(variant, s.moves, {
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
      const { t: text, words: w } = textRef.current;
      // The hint as the move list would write it.
      const played = g.play(res.move, g.turn);
      if (!played.ok) return;
      flash(text.hintToast({ move: w.move(played.record) }).value);
    } catch (error) {
      if (!(error instanceof EngineCancelledError)) console.error(error);
    } finally {
      setHinting(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, flash, hinting, setGame]);

  const resign = () => {
    const s = gameRef.current;
    if (!s || !confirm(t.confirmResign.value)) return;
    engine.cancel();
    setGame({
      ...s,
      clocks: settledClocks(s),
      ended: { result: other(s.human), reason: "resign" },
    });
  };

  /** A new game (replaces the saved game of its variant only). */
  const startGame = useCallback(
    (next: AiSettings) => {
      engine.cancel();
      // A game of the other variant on screen stays saved, clock stopped.
      const cur = gameRef.current;
      if (cur && variantOf(cur) !== next.variant) leaveGame();
      saveAiSettings(next);
      setSettings(next);
      setGame(newAiGame(next));
      setSetupOpen(false);
      setLevelOpen(false);
      setNewGameOpen(false);
      setLastInfo(null);
      setResultPeek(false);
      resync();
      showGame(next.variant);
    },
    [engine, resync, setGame, leaveGame, showGame]
  );

  /** 「结束这一盘」: forget the game on screen, back to the setup page. */
  const endGame = useCallback(() => {
    const s = gameRef.current;
    engine.cancel();
    setNewGameOpen(false);
    setPromo(null);
    if (s) {
      setSettings(settingsOf(s));
      clearAiGame(variantOf(s));
    }
    gameRef.current = null;
    setGameState(null);
    resync();
    showGame(null);
  }, [engine, resync, showGame]);

  useEffect(() => {
    if (!loaded) setSettings(loadAiSettings());
    const cur = gameRef.current;
    if (!play) {
      // To the setup page, with the settings of the game left (if any). The
      // game stays saved (clock stopped); nothing is on screen behind.
      if (cur) {
        engine.cancel();
        leaveGame();
        setSettings(settingsOf(cur));
        gameRef.current = null;
        setGameState(null);
        setPromo(null);
        setLastInfo(null);
        setResultPeek(false);
        animating.current = animating.current.then(() => syncScene());
      }
      setSetupOpen(true);
      setLoaded(true);
      return;
    }
    const saved = loadAiGame(play);
    if (!saved) {
      // Nothing to come back to (finished elsewhere, storage cleared).
      setSettings((s) => ({ ...s, variant: play }));
      setSetupOpen(true);
      setLoaded(true);
      showGame(null);
      return;
    }
    if (cur?.id === saved.id) {
      // Back to the game on screen (or one just started): restart its clock.
      setGame({ ...cur, turnStartedAt: Date.now() });
    } else {
      // Another game (「回到…那盘」 in the 新的一局 panel): this one stays saved.
      engine.cancel();
      if (cur) leaveGame();
      gameRef.current = saved;
      setGameState(saved);
      setLastInfo(null);
      setResultPeek(false);
      // Same variant: the scene is already up, show the new position.
      animating.current = animating.current.then(() => syncScene());
    }
    setSetupOpen(false);
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play]);

  const changeLevel = (lv: EngineLevel) => {
    const s = gameRef.current;
    setLevelOpen(false);
    if (!s || s.level === lv) return;
    setGame({ ...s, level: lv });
    saveAiSettings({ ...settingsOf(s), level: lv });
    flash(t.levelChanged({ level: levelText[lv].label }).value);
  };

  // ------------------------------------------------------------ clocks
  useEffect(() => {
    const s = gameRef.current;
    if (!s || !playing || !s.clocks) return;
    const left = aiRemainingMs(s, turn, turn, true);
    if (left === null) return;
    const startedAt = s.turnStartedAt;
    const movesAtStart = s.moves;
    const timeout = () => {
      const current = gameRef.current;
      if (
        !current ||
        current.turnStartedAt !== startedAt ||
        current.moves !== movesAtStart
      )
        return;
      const remaining = aiRemainingMs(current, turn, turn, true);
      if (remaining === null || remaining > 0) return;
      engine.cancel();
      setPromo(null);
      // The variant decides (chess: a bare king can't win → draw), like rooms.
      const { game: g } = replay(current.moves, variantOf(current));
      g.timeout(turn);
      setGame({
        ...current,
        clocks: settledClocks(current),
        ended: {
          result: g.result ?? other(turn),
          reason: g.reason ?? "timeout",
        },
      });
    };
    const timer = setTimeout(timeout, Math.max(0, left));
    return () => clearTimeout(timer);
  }, [
    engine,
    game?.clocks,
    game?.id,
    game?.turnStartedAt,
    playing,
    setGame,
    turn,
  ]);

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
  // Test hook (dev only): click a board square without raycasting.
  useEffect(() => {
    if (!testHooks()) return;
    (window as unknown as { __pg?: unknown }).__pg = {
      click: onSquareClick,
      state: () => {
        const s = gameRef.current;
        const r = cache.get(s?.moves ?? [], variantOf(s));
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
  }, [onSquareClick, engine, cache]);

  // ------------------------------------------------------------ render
  const top: Side = computer;
  const bottom: Side = human;
  const records = replayed.game.moves;
  const caps = capturesBy(records);
  const last = records[records.length - 1];
  const inCheck = playing && !!last?.check;
  const checkHint = useFirstCheckHint(inCheck && turn === human);
  const tcText = words.tc(game?.timeControl);
  const levelLabel = levelText[level].label;
  const headline = !playing
    ? t.headline.over
    : turn === human
      ? (records.length === 0 ? t.headline.youFirst : t.headline.yourTurn)({
          move: words.toMove(turn),
        })
      : t.headline.thinking({ move: words.toMove(turn) });
  const variantTag =
    variant === "chess" ? `${words.variantName(variant)} · ` : "";
  const sub = (
    <>
      {variantTag}
      {t.headline.sub({
        round: words.round(roundOf(records.length)),
        level: levelLabel,
        clock: tcText,
      })}
    </>
  );

  const cards = (compact: boolean) =>
    game
      ? {
          top: (
            <PlayerHud
              active={playing && turn === top}
              avatar={ROBOT_AVATAR}
              captured={caps[top]}
              className={compact ? "min-w-0 flex-1" : undefined}
              clock={aiRemainingMs(game, top, turn, playing)}
              clockBase={playing && game.clocks ? game.clocks[top] : undefined}
              clockStartedAt={
                playing && turn === top ? game.turnStartedAt : null
              }
              compact={compact}
              meta={levelLabel}
              name={t.computer.value}
              side={top}
              status={
                thinking ? (
                  <>
                    <PencilWiggle /> {t.player.thinking}
                  </>
                ) : null
              }
            />
          ),
          bottom: (
            <PlayerHud
              active={playing && turn === bottom}
              avatar={myAvatar}
              captured={caps[bottom]}
              className={compact ? undefined : "mt-auto"}
              clock={aiRemainingMs(game, bottom, turn, playing)}
              clockBase={
                playing && game.clocks ? game.clocks[bottom] : undefined
              }
              clockStartedAt={
                playing && turn === bottom ? game.turnStartedAt : null
              }
              compact={compact}
              meta={bottom === "r" ? t.player.first : t.player.second}
              name={myName}
              side={bottom}
              status={playing && turn === bottom ? t.player.yourTurn : null}
              you
            />
          ),
        }
      : null;

  const actions = (size: "xs" | "sm") =>
    game && !setupOpen ? (
      <>
        <DoodleButton disabled={!canUndo} onClick={undo} size={size}>
          {t.actions.undo}
        </DoodleButton>
        <DoodleButton
          disabled={!playing || turn !== human || hinting}
          onClick={() => void hint()}
          size={size}
          tone="green"
        >
          {hinting ? t.actions.hinting : t.actions.hint}
        </DoodleButton>
        {playing && (
          <DoodleButton onClick={resign} size={size} tone="red">
            {t.actions.resign}
          </DoodleButton>
        )}
        <DoodleButton
          aria-expanded={newGameOpen}
          data-testid="ai-new-game"
          onClick={() => {
            setLevelOpen(false);
            setNewGameOpen((v) => !v);
          }}
          size={size}
          tone="yellow"
        >
          {t.actions.newGame}
        </DoodleButton>
      </>
    ) : null;

  const tools = (block: boolean) => (
    <>
      <DoodleButton
        block={block}
        onClick={() => sceneRef.current?.resetView()}
        size="xs"
      >
        {t.actions.view}
      </DoodleButton>
      <DoodleButton
        block={block}
        onClick={() => setClassicOnly((v) => !v)}
        size="xs"
        tone={classicOnly ? "green" : "plain"}
      >
        {classicOnly ? t.actions.classicOn : t.actions.classicOff}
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
    <GameVariantProvider value={variant}>
      <div className="paper-grid relative h-dvh w-full overflow-hidden select-none">
        <BoardView
          className="absolute inset-0"
          game
          variant={variant}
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
                    ? t.debug.book
                    : t.debug.searched({
                        depth: lastInfo.depth,
                        score: lastInfo.score,
                      })}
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
              <DoodleButton
                render={<LocalizedLink to="/" />}
                size="xs"
                tone="ghost"
              >
                {t.actions.lobby}
              </DoodleButton>
              <div className="relative">
                <DoodleButton
                  onClick={() => setLevelOpen((v) => !v)}
                  size="xs"
                  tone={levelOpen ? "yellow" : "plain"}
                >
                  {t.actions.level}
                </DoodleButton>
                {levelOpen && game && (
                  <LevelPicker current={game.level} onPick={changeLevel} />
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
                    <DoodleButton
                      block
                      render={<LocalizedLink to="/" />}
                      size="xs"
                    >
                      {t.actions.backToLobby}
                    </DoodleButton>
                    <DoodleButton
                      block
                      onClick={() => setLevelOpen(true)}
                      size="xs"
                    >
                      {t.actions.level}
                    </DoodleButton>
                    {tools(true)}
                  </MoreMenu>
                </div>
              </div>
              <HudHeadline className="mt-1" sub={sub} title={headline} />
            </div>
            {levelOpen && game && (
              <div className="absolute top-[140px] right-3 z-40">
                <LevelPicker current={game.level} onPick={changeLevel} />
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
              <CheckNote
                at={turn === human ? "bottom" : "top"}
                compact={!wide}
              />
            )}
            {checkHint && <CheckHintNote compact={!wide} />}
            {toast && <HudToast key={toast.id} text={toast.text} />}
          </>
        )}
        {promo && playing && (
          <PromotionPicker
            compact={!wide}
            onCancel={cancelPromotion}
            onPick={pickPromotion}
            side={human}
          />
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
            onSetup={() => showGame(null)}
            onUndo={() => {
              setResultPeek(false);
              undo();
            }}
            me={{ name: myName, avatar: myAvatar }}
            outcome={outcome}
            peek={resultPeek}
            records={records}
          />
        )}

        {newGameOpen && game && !setupOpen && (
          <NewGamePanel
            compact={!wide}
            game={game}
            onCancel={() => setNewGameOpen(false)}
            onContinue={(v) => {
              setNewGameOpen(false);
              showGame(v);
            }}
            onEnd={endGame}
            onRestart={(next) => startGame(next)}
            onSetup={() => {
              setNewGameOpen(false);
              showGame(null);
            }}
            over={over}
          />
        )}

        {loaded && setupOpen && (
          <SetupPage
            initial={settings}
            onContinue={showGame}
            onStart={startGame}
          />
        )}
      </div>
    </GameVariantProvider>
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
  me,
}: {
  me: { name: string; avatar: AvatarConfig | null };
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
  const { result: c, computer } = useIntlayer("ai-game");
  const words = useGameWords();
  const level = useLevelText()[game.level].label;
  const tc = words.tc(game.timeControl);
  const localizedPath = useLocalizedPath();
  const url = `${location.origin}${localizedPath("/ai")}`; // client-only route
  const extra: string[] = [];
  if (game.hintsUsed) extra.push(c.hints({ count: game.hintsUsed }).value);
  if (game.undosUsed) extra.push(c.undos({ count: game.undosUsed }).value);
  // Lost (or drawn) and not through the course of this game yet: the lessons.
  const variant = variantOf(game);
  const [offerLessons] = useState(
    () => verdict !== "win" && !hasGraduated(variant)
  );
  return (
    <ResultPanel
      durationMs={aiDuration(game)}
      players={
        {
          [game.human]: { ...me, you: true },
          [other(game.human)]: { name: computer.value, avatar: ROBOT_AVATAR },
        } as Record<Side, ResultPlayer>
      }
      extra={
        <>
          {canUndo && (
            <DoodleButton onClick={onUndo} size="sm">
              {c.undoOne}
            </DoodleButton>
          )}
          <DoodleButton onClick={onSetup} size="sm">
            {c.changeSettings}
          </DoodleButton>
          {offerLessons && (
            <DoodleButton
              data-testid="ai-result-learn"
              render={
                <LocalizedLink params={{ variant }} to="/learn/$variant" />
              }
              size="sm"
              tone="yellow"
            >
              {c.learn}
            </DoodleButton>
          )}
        </>
      }
      lastPiece={lastPiece}
      modeText={
        (variantOf(game) === "chess"
          ? `${words.variantName("chess")} · `
          : "") + c.mode({ level, clock: tc }).value
      }
      onPeekChange={onPeekChange}
      peek={peek}
      primary={
        <DoodleButton onClick={onAgain} size="lg" tone="red">
          {c.again}
        </DoodleButton>
      }
      reason={outcome.reason}
      reasonText={words.reason(outcome.reason, verdict)}
      records={records}
      share={{
        title: c.shareTitle.value,
        text: (verdict === "win"
          ? c.shareWin
          : verdict === "draw"
            ? c.shareDraw
            : c.shareLose)({ level }).value,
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
}: {
  current: EngineLevel;
  onPick: (level: EngineLevel) => void;
}) {
  const { levelPicker: c } = useIntlayer("ai-game");
  const levelText = useLevelText();
  return (
    <DoodleCard
      className="absolute top-full right-0 z-30 mt-2 w-64 p-3"
      rotate={-0.8}
      tone="white"
    >
      <p className="font-hand text-[18px] text-faint">{c.title}</p>
      <div className="mt-2 grid gap-1.5">
        {ENGINE_LEVEL_ORDER.map((lv) => (
          <DoodleButton
            align="start"
            block
            hint={levelText[lv].blurb}
            key={lv}
            onClick={() => onPick(lv)}
            size="xs"
            tone={lv === current ? "yellow" : "plain"}
          >
            {lv === current ? "✓ " : ""}
            {levelText[lv].label}
          </DoodleButton>
        ))}
      </div>
    </DoodleCard>
  );
}

/**
 * 「新的一局」 during a game: start over, switch to the other game (back to
 * its unfinished game, or a new one), more settings, end this game, cancel.
 * Choices that throw away moves ask once, right in the panel.
 */
function NewGamePanel({
  game,
  over,
  compact,
  onRestart,
  onContinue,
  onSetup,
  onEnd,
  onCancel,
}: {
  game: AiGameState;
  over: boolean;
  compact: boolean;
  onRestart: (settings: AiSettings) => void;
  onContinue: (variant: Variant) => void;
  onSetup: () => void;
  onEnd: () => void;
  onCancel: () => void;
}) {
  const { newGame: c } = useIntlayer("ai-game");
  const words = useGameWords();
  const variant = variantOf(game);
  const otherVariant: Variant = variant === "chess" ? "xiangqi" : "chess";
  const settings = settingsOf(game);
  // The other game's unfinished save, if any (read once, when opened).
  const [otherSave] = useState(
    () => unfinishedAiGames().find((g) => variantOf(g) === otherVariant) ?? null
  );
  const [asking, setAsking] = useState<"restart" | "end" | null>(null);
  // Moves would be lost: ask first.
  const atStake = !over && game.moves.length > 0;
  const name = words.variantName(variant);
  const otherName = words.variantName(otherVariant);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const confirmRow = (text: ReactNode, onYes: () => void) => (
    <div
      className="flex flex-wrap items-center gap-2 px-1 py-1"
      data-testid="ai-new-game-confirm"
      role="alert"
    >
      <span className="w-full font-hand text-[18px] leading-snug text-crayon-red">
        {text}
      </span>
      <DoodleButton onClick={onYes} size="sm" tone="red">
        {c.yes}
      </DoodleButton>
      <DoodleButton onClick={() => setAsking(null)} size="sm">
        {c.no}
      </DoodleButton>
    </div>
  );

  return (
    <div
      className={cn(
        "absolute inset-0 z-40 flex justify-center bg-[rgb(244_239_227/0.55)] p-3",
        compact
          ? "items-end pb-[max(env(safe-area-inset-bottom),12px)]"
          : "items-center"
      )}
      data-testid="ai-new-game-panel"
    >
      <button
        aria-label={c.cancel.value}
        className="absolute inset-0 cursor-default"
        onClick={onCancel}
        tabIndex={-1}
        type="button"
      />
      <DoodleCard
        aria-labelledby="ai-new-game-title"
        className="relative max-h-full w-full max-w-[420px] overflow-y-auto px-4 pt-4 pb-4"
        role="dialog"
        rotate={-0.6}
        tape="top-right"
        tone="white"
      >
        <h2
          className="font-brush text-[30px] leading-tight text-ink"
          id="ai-new-game-title"
        >
          {c.title}
        </h2>
        {!over && (
          <p className="mt-0.5 font-hand text-[17px] leading-snug text-pencil">
            {c.saved}
          </p>
        )}
        <div className="mt-3 grid gap-2">
          {asking === "restart" ? (
            confirmRow(c.restartConfirm, () => onRestart(settings))
          ) : (
            <PanelChoice
              choice="restart"
              hint={c.restartHint({ variant: name })}
              onClick={() =>
                atStake ? setAsking("restart") : onRestart(settings)
              }
              title={c.restart}
              tone="yellow"
            />
          )}
          {otherSave ? (
            <>
              <PanelChoice
                choice="continue-other"
                hint={c.continueOtherHint({
                  round: words.round(roundOf(otherSave.moves.length)),
                })}
                icon={<VariantIcon variant={otherVariant} />}
                onClick={() => onContinue(otherVariant)}
                title={c.continueOther({ variant: otherName })}
                tone="purple"
              />
              <button
                className="-mt-0.5 self-start px-2 text-left font-hand text-[17px] text-pencil underline decoration-dotted underline-offset-4 hover:text-ink"
                data-choice="new-other"
                onClick={() =>
                  onRestart({ ...settings, variant: otherVariant })
                }
                type="button"
              >
                {c.newOther({ variant: otherName })}
              </button>
            </>
          ) : (
            <PanelChoice
              choice="switch"
              hint={c.switchHint}
              icon={<VariantIcon variant={otherVariant} />}
              onClick={() => onRestart({ ...settings, variant: otherVariant })}
              title={c.switchTo({ variant: otherName })}
              tone="purple"
            />
          )}
          <PanelChoice
            choice="setup"
            hint={c.moreHint}
            onClick={onSetup}
            title={c.more}
            tone="plain"
          />
          {asking === "end" ? (
            confirmRow(c.endConfirm, onEnd)
          ) : (
            <PanelChoice
              choice="end"
              hint={c.endHint}
              onClick={() => (atStake ? setAsking("end") : onEnd())}
              title={c.end}
              tone="red"
            />
          )}
        </div>
        <div className="mt-3 flex justify-end">
          <DoodleButton
            data-choice="cancel"
            onClick={onCancel}
            size="sm"
            tone="ghost"
          >
            {c.cancel}
          </DoodleButton>
        </div>
      </DoodleCard>
    </div>
  );
}

/** One choice of the 「新的一局」 panel: what it does, and a line on what happens. */
function PanelChoice({
  choice,
  title,
  hint,
  icon,
  tone,
  onClick,
}: {
  choice: string;
  title: ReactNode;
  hint: ReactNode;
  icon?: ReactNode;
  tone: "yellow" | "purple" | "plain" | "red";
  onClick: () => void;
}) {
  const t = TONES[tone];
  return (
    <button
      className="dd-focus relative isolate flex w-full items-center gap-2.5 px-3.5 py-2 text-left transition-transform hover:-rotate-[0.6deg]"
      data-choice={choice}
      onClick={onClick}
      type="button"
    >
      <RoughBox
        bg={t.bg}
        fill={t.fill}
        hachureGap={12}
        seed={`ng-${choice}`}
        stroke={t.stroke}
        strokeWidth={1.8}
      />
      {icon && <span className="shrink-0 text-[26px]">{icon}</span>}
      <span className="min-w-0">
        <span className="block font-cute text-[20px] leading-tight text-ink">
          {title}
        </span>
        <span className="block font-hand text-[17px] leading-snug text-pencil">
          {hint}
        </span>
      </span>
    </button>
  );
}

/** 「继续上一盘」: one unfinished saved game, opened with one click. */
function ContinueCard({
  game,
  onOpen,
  seed,
}: {
  game: AiGameState;
  onOpen: () => void;
  seed: number;
}) {
  const variant = variantOf(game);
  const { setup: c } = useIntlayer("ai-game");
  const words = useGameWords(variant);
  const level = useLevelText()[game.level].label;
  const plies = game.moves.length;
  const turn: Side = plies % 2 === 0 ? "r" : "b";
  return (
    <button
      className="dd-focus group relative isolate flex w-full flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 text-left transition-transform hover:-rotate-1 sm:flex-nowrap lg:gap-4 lg:px-5 lg:py-4"
      data-testid="ai-continue-card"
      data-variant={variant}
      onClick={onOpen}
      type="button"
    >
      <RoughBox
        bg="#fff6dc"
        fill="#f3c24a"
        fillWeight={1}
        hachureGap={16}
        seed={seed}
        shadow
        stroke="#8a6a10"
        strokeWidth={2.4}
      />
      <VariantIcon className="text-[40px] lg:text-[52px]" variant={variant} />
      <span className="min-w-0 flex-1 basis-[12rem]">
        <span className="block font-cute text-[21px] leading-tight text-ink lg:text-[22px]">
          {c.continue.round({
            variant: words.variantName(variant),
            round: (
              <span className="whitespace-nowrap">
                {words.round(roundOf(plies))}
              </span>
            ),
          })}
        </span>
        <span className="block font-hand text-[16px] leading-snug text-pencil lg:text-[18px]">
          {c.continue.meta({
            level,
            side: words.side(game.human),
            clock: words.tc(game.timeControl),
          })}
        </span>
        <span className="block font-hand text-[16px] leading-snug text-crayon-red lg:text-[17px]">
          {turn === game.human ? c.continue.yourMove : c.continue.computerMove}
        </span>
      </span>
      <span className="relative isolate ml-auto shrink-0 px-3.5 py-1 font-cute text-[17px] text-ink transition-transform group-hover:translate-x-0.5 lg:text-[19px]">
        <RoughBox
          bg="#fffdf6"
          seed={seed + 40}
          shape="pill"
          stroke="#2f2b3a"
          strokeWidth={1.8}
        />
        {c.continue.open}
      </span>
    </button>
  );
}

function SetupPage({
  initial,
  onStart,
  onContinue,
}: {
  initial: AiSettings;
  onStart: (s: AiSettings) => void;
  onContinue: (variant: Variant) => void;
}) {
  // Unfinished saved games (one per game), last played first.
  const [saved] = useState(unfinishedAiGames);
  const [variant, setVariant] = useState<Variant>(initial.variant);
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
  const { setup: c, computer } = useIntlayer("ai-game");
  const words = useGameWords(variant);
  const levelText = useLevelText();
  const sides = variant === "chess" ? c.sidesChess : c.sides;
  const sideOptions = [
    { value: "r" as const, label: sides.r.value },
    { value: "b" as const, label: sides.b.value },
    { value: "random" as const, label: c.sides.random.value },
  ];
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
          <LocalizedLink
            className="font-hand text-[22px] text-ink-soft hover:text-ink"
            to="/"
          >
            {c.back}
          </LocalizedLink>
          <h1 className="font-brush text-[42px] leading-tight text-ink lg:text-[60px]">
            <Underline color="#3c4fae" seed={4}>
              {c.title}
            </Underline>
          </h1>
          <p className="font-hand text-[20px] text-faint lg:text-[24px]">
            {c.sub}
          </p>
          <div className="ml-auto">
            <SoundButton />
          </div>
        </header>

        {saved.length > 0 && (
          <section
            aria-labelledby="ai-continue-title"
            className="mt-5 lg:mt-7"
            data-testid="ai-continue"
          >
            <h2
              className="font-hand text-[24px] text-ink-soft"
              id="ai-continue-title"
            >
              {c.continue.title}
            </h2>
            <div
              className={cn(
                "mt-2 grid gap-3 lg:gap-4",
                saved.length > 1 && "lg:grid-cols-2"
              )}
            >
              {saved.map((g, i) => (
                <ContinueCard
                  game={g}
                  key={g.id}
                  onOpen={() => onContinue(variantOf(g))}
                  seed={11 + i}
                />
              ))}
            </div>
          </section>
        )}

        <DoodleCard
          className="mt-6 px-5 pt-5 pb-6 lg:mt-8 lg:px-8"
          tape="top-left"
        >
          {/* who plays whom */}
          <div className="flex items-center justify-center gap-4 lg:gap-8">
            <div className="flex flex-col items-center">
              {mySide && variant === "chess" ? (
                // chess: the king and the queen
                <span className="flex items-end" data-testid="setup-royals">
                  <PieceCharacter side={mySide} size={88} type="K" />
                  <PieceCharacter
                    className="-ml-4"
                    side={mySide}
                    size={76}
                    type="Q"
                  />
                </span>
              ) : mySide ? (
                <PieceCharacter side={mySide} size={88} type="K" />
              ) : (
                <span className="grid size-[88px] place-items-center font-brush text-[56px] text-faint">
                  ?
                </span>
              )}
              <span className="font-cute text-[16px] text-ink-soft">
                {c.youAs({
                  side: mySide ? words.side(mySide) : c.random.value,
                })}
              </span>
            </div>
            <span className="font-brush text-[48px] text-ink">{c.versus}</span>
            <div className="flex flex-col items-center">
              <PgAvatar config={ROBOT_AVATAR} name={computer.value} size={88} />
              <span className="font-cute text-[16px] text-ink-soft">
                {c.computerAs({ level: levelText[level].label })}
              </span>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4">
            <h2 className="font-hand text-[24px] text-ink-soft">{c.variant}</h2>
            <LocalizedLink
              className="dd-focus font-hand text-[19px] text-crayon-blue underline decoration-dashed underline-offset-4 hover:text-ink"
              data-testid="ai-learn-link"
              params={{ variant }}
              to="/learn/$variant"
            >
              {c.learnLink}
            </LocalizedLink>
          </div>
          <div className="mt-2">
            <VariantCards onValueChange={setVariant} value={variant} />
          </div>

          <h2 className="mt-4 font-hand text-[24px] text-ink-soft">
            {c.level}
          </h2>
          <div
            aria-label={c.level.value}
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
                      {levelText[lv].label}
                    </span>
                    <span className="flex">
                      {Array.from({ length: i + 1 }, (_, k) => (
                        <Star className="w-4" key={k} />
                      ))}
                    </span>
                  </span>
                  <span className="mt-1 font-hand text-[17px] leading-snug text-pencil">
                    {levelText[lv].blurb}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            <div>
              <h2 className="font-hand text-[24px] text-ink-soft">{c.side}</h2>
              <DoodleSegmented
                aria-label={c.side.value}
                className="mt-2"
                onValueChange={(v) => setSide(v)}
                options={sideOptions}
                tone="red"
                value={side}
                variant="circle"
              />
            </div>
            <div>
              <h2 className="font-hand text-[24px] text-ink-soft">{c.clock}</h2>
              <DoodleSegmented
                aria-label={c.clock.value}
                className="mt-2"
                onValueChange={(v) => setTcIndex(Number(v))}
                options={AI_TIME_CONTROLS.map((t, i) => ({
                  value: String(i),
                  label: words.tc(t.value),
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
                  variant,
                  level,
                  side,
                  timeControl: AI_TIME_CONTROLS[tcIndex]!.value,
                })
              }
              size="lg"
              tone="red"
            >
              {c.start}
            </DoodleButton>
            <DoodleButton render={<LocalizedLink to="/" />} size="md">
              {c.lobby}
            </DoodleButton>
          </div>
          {saved.some((g) => variantOf(g) === variant) && (
            <p
              className="mt-3 font-hand text-[17px] text-faint"
              data-testid="ai-replaces-note"
            >
              {c.replaces({ variant: words.variantName(variant) })}
            </p>
          )}
        </DoodleCard>
      </div>
    </div>
  );
}

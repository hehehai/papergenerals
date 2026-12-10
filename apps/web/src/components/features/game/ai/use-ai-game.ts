/**
 * 人机对战: the game against the built-in engine — its saved state (one per
 * 棋种, ai-game.ts), the page address (`?play=<variant>` = the game on
 * screen, none = the setup page), the computer's turn in the engine worker,
 * the player's moves on the shared game board, clocks, hints, undo, resign,
 * new games and levels. AiGameView draws what this returns.
 */
import { useClassicOnly } from "@/game/game-prefs";
import {
  DEFAULT_SET,
  DEFAULT_VARIANT,
  ENGINE_LEVELS,
  type EngineLevel,
  type Move,
  other,
  type Side,
  type Variant,
  variantOf,
} from "@papergenerals/game";
import { getRouteApi } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useIntlayer } from "react-intlayer";
import {
  type AiGameState,
  type AiSettings,
  type AiStart,
  aiGameOver,
  aiRemainingMs,
  aiStartTurn,
  clearAiGame,
  firstMover,
  loadAiGame,
  loadAiSettings,
  moverOf,
  newAiGame,
  pausedAiGame,
  saveAiGame,
  saveAiSettings,
  settingsOf,
} from "@/game/ai-game";
import { askConfirm } from "@/components/doodle/confirm-store";
import { resultCue, useCueOnChange, useVoicePreset } from "@/game/audio";
import type { Designs } from "@/game/board-scene";
import { settleClocks, sideToMove } from "@/game/clock";
import { EngineCancelledError, EngineClient } from "@/game/engine-client";
import { useGameWords } from "@/game/game-words";
import { replay } from "@/game/replay";
import { ReplayCache } from "@/game/replay-cache";
import { useMyDesigns } from "@/game/use-my-designs";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";
import { exposeTestHook } from "@/lib/test-hooks";
import { useGameBoard } from "../board/use-game-board";
import { useToast } from "../hud";
import { useHoldUpdates } from "../../pwa/use-pwa";
import { useLevelText } from "./level-text";

/** The computer never answers faster than this (feels less robotic). */
const MIN_THINK_MS = 450;
const HINT_TIME_MS = 1200;

const aiRoute = getRouteApi("/{-$locale}/ai");

/** Clocks with the running turn's time taken off (the game just ended). */
function settledClocks(s: AiGameState): AiGameState["clocks"] {
  if (!s.clocks) return null;
  return settleClocks(
    s.clocks,
    sideToMove(s.moves.length, firstMover(s)),
    s.turnStartedAt,
    Date.now()
  );
}

export function useAiGame() {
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
  // `?fen=…&side=…` with `play`: start a game from that position (the
  // content pages' 「从这个局面和电脑接着下」); then the address becomes
  // `?play=<variant>` like any game.
  const {
    play,
    variant: queryVariant,
    fen: startFen,
    side: startSide,
  } = aiRoute.useSearch();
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
  const [classicOnly, setClassicOnly] = useClassicOnly();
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

  // Incremental: committing a move plays one move, not the whole game.
  const cache = useMemo(() => new ReplayCache(), []);
  const replayed = useMemo(
    () => cache.get(game?.moves ?? [], variant, game?.fen),
    [cache, game?.moves, variant, game?.fen]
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
  // 「有新版本啦」 waits until the game ends (a started game: moves played).
  useHoldUpdates(playing && (game?.moves.length ?? 0) > 0);

  // ------------------------------------------------------------ designs
  const myDesigns = useMyDesigns();
  const designs: Designs = useMemo(() => {
    if (classicOnly) return { r: null, b: null };
    return human === "r"
      ? { r: myDesigns, b: DEFAULT_SET }
      : { r: DEFAULT_SET, b: myDesigns };
  }, [classicOnly, human, myDesigns]);
  const voiceOf = useVoicePreset(designs, human);

  // ------------------------------------------------------------ moves
  const commitRef = useRef<(move: Move) => boolean>(() => false);
  const board = useGameBoard({
    cache,
    designs,
    position: (sceneVariant) => {
      const s = gameRef.current;
      return s
        ? { moves: s.moves, variant: variantOf(s), fen: s.fen }
        : { moves: [], variant: sceneVariant };
    },
    player: () => {
      const s = gameRef.current;
      if (!s || setupOpen || s.ended) return null;
      const v = variantOf(s);
      if (cache.get(s.moves, v, s.fen).game.over) return null;
      return { moves: s.moves, variant: v, fen: s.fen, side: s.human };
    },
    play: (move) => void commitRef.current(move),
    voiceOf,
  });
  const { animating, sceneRef } = board;

  const commitMove = useCallback(
    (move: Move): boolean => {
      const s = gameRef.current;
      if (!s || s.ended) return false;
      const variant = variantOf(s);
      const { game: before } = cache.get(s.moves, variant, s.fen);
      if (before.over) return false;
      const mover = before.turn;
      const stored: Move = {
        from: move.from ? [move.from[0], move.from[1]] : null,
        to: [move.to[0], move.to[1]],
        ...(move.promotion && { promotion: move.promotion }),
        ...(move.promote && { promote: true }),
        ...(move.drop && { drop: move.drop }),
      };
      const next = [...s.moves, stored];
      // An illegal move is not played: the cache stays at s.moves.
      const { game: g, records } = cache.get(next, variant, s.fen);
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
      board.animateMove(move, g);
      return true;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [setGame, cache]
  );
  commitRef.current = commitMove;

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
        timeMs === undefined ? { level } : { level, timeMs },
        { fen: s.fen }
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
  }, [
    computerToMove,
    moves,
    level,
    computer,
    engine,
    commitMove,
    flash,
    animating,
  ]);

  // ------------------------------------------------------------ actions
  const first = game ? firstMover(game) : "r";
  const humanPlies = game
    ? game.moves.filter((_, i) => moverOf(first, i) === human).length
    : 0;
  const canUndo = !!game && !game.ended && humanPlies > 0 && !setupOpen;

  const undo = useCallback(() => {
    const s = gameRef.current;
    if (!s || s.ended) return;
    // Back to before the player's last move.
    const first = firstMover(s);
    let i = s.moves.length - 1;
    while (i >= 0 && moverOf(first, i) !== s.human) i--;
    if (i < 0) return;
    engine.cancel();
    setHinting(false);
    board.clearPromotion();
    setGame({
      ...s,
      moves: s.moves.slice(0, i),
      turnStartedAt: Date.now(),
      undosUsed: s.undosUsed + 1,
    });
    board.resync();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, setGame]);

  const hint = useCallback(async () => {
    const s = gameRef.current;
    if (!s || s.ended || hinting) return;
    const variant = variantOf(s);
    const { game: g } = replay(s.moves, variant, s.fen);
    if (g.over || g.turn !== s.human) return;
    setHinting(true);
    try {
      const res = await engine.search(
        variant,
        s.moves,
        { level: "expert", timeMs: HINT_TIME_MS, noise: 0 },
        { fen: s.fen }
      );
      const now = gameRef.current;
      if (!res.move || now?.id !== s.id || now.moves.length !== s.moves.length)
        return;
      setGame({ ...now, hintsUsed: now.hintsUsed + 1 });
      const scene = sceneRef.current;
      await animating.current;
      if (scene) board.select(res.move.from, [res.move.to], s.human);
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

  const resign = async () => {
    if (!gameRef.current) return;
    const ok = await askConfirm({
      title: t.confirmResign.title.value,
      description: t.confirmResign.text.value,
      confirmText: t.confirmResign.yes.value,
      cancelText: t.confirmResign.no.value,
      tone: "danger",
    });
    // The game may have ended (or changed) while the box was open.
    const s = gameRef.current;
    if (!ok || !s || s.ended) return;
    engine.cancel();
    setGame({
      ...s,
      clocks: settledClocks(s),
      ended: { result: other(s.human), reason: "resign" },
    });
  };

  /**
   * A new game (replaces the saved game of its variant only), from the
   * initial position or from `start` (a position and the player's side).
   */
  const startGame = useCallback(
    (next: AiSettings, start?: AiStart) => {
      engine.cancel();
      // A game of the other variant on screen stays saved, clock stopped.
      const cur = gameRef.current;
      if (cur && variantOf(cur) !== next.variant) leaveGame();
      saveAiSettings(next);
      setSettings(next);
      setGame(newAiGame(next, start));
      setSetupOpen(false);
      setLevelOpen(false);
      setNewGameOpen(false);
      setLastInfo(null);
      setResultPeek(false);
      board.resync();
      showGame(next.variant);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [engine, setGame, leaveGame, showGame]
  );

  /**
   * The game picked on the setup page (not saved yet): the board behind the
   * page follows it, so it is already drawn when the game starts.
   */
  const previewVariant = useCallback((v: Variant) => {
    if (!gameRef.current) setSettings((s) => ({ ...s, variant: v }));
  }, []);

  /** 「结束这一盘」: forget the game on screen, back to the setup page. */
  const endGame = useCallback(() => {
    const s = gameRef.current;
    engine.cancel();
    setNewGameOpen(false);
    board.clearPromotion();
    if (s) {
      setSettings(settingsOf(s));
      clearAiGame(variantOf(s));
    }
    gameRef.current = null;
    setGameState(null);
    board.resync();
    showGame(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, showGame]);

  /**
   * `/ai?play=<variant>&fen=…&side=…`: a game from that position. A position
   * that can't be played (malformed, impossible, already over) opens the
   * setup page with a note; an unfinished game of that variant is only
   * replaced when the player says so.
   */
  const startFromPosition = async (v: Variant, fen: string, side?: Side) => {
    const turn = aiStartTurn(v, fen);
    if (!turn) {
      setSettings((s) => ({ ...s, variant: v }));
      setSetupOpen(true);
      setLoaded(true);
      showGame(null);
      flash(t.fromPosition.bad.value);
      return;
    }
    const saved = loadAiGame(v);
    if (saved && !aiGameOver(saved) && saved.moves.length > 0) {
      const ok = await askConfirm({
        title: t.fromPosition.title.value,
        description: t.fromPosition.text.value,
        confirmText: t.fromPosition.yes.value,
        cancelText: t.fromPosition.no.value,
      });
      if (!ok) {
        // Back to the unfinished game (the address loses the position).
        showGame(v);
        return;
      }
    }
    startGame(
      { ...loadAiSettings(), variant: v },
      { fen: fen.trim(), side: side ?? turn }
    );
    setLoaded(true);
  };

  useEffect(() => {
    if (!loaded) setSettings(loadAiSettings());
    const cur = gameRef.current;
    if (play && startFen !== undefined) {
      void startFromPosition(play, startFen, startSide);
      return;
    }
    if (!play) {
      // To the setup page, with the settings of the game left (if any). The
      // game stays saved (clock stopped); nothing is on screen behind.
      if (cur) {
        engine.cancel();
        leaveGame();
        setSettings(
          queryVariant
            ? { ...settingsOf(cur), variant: queryVariant }
            : settingsOf(cur)
        );
        gameRef.current = null;
        setGameState(null);
        board.clearPromotion();
        setLastInfo(null);
        setResultPeek(false);
        animating.current = animating.current.then(() => board.syncScene());
      } else if (queryVariant) {
        setSettings((s) => ({ ...s, variant: queryVariant }));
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
      animating.current = animating.current.then(() => board.syncScene());
    }
    setSetupOpen(false);
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play, startFen]);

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
      board.clearPromotion();
      // The variant decides (chess: a bare king can't win → draw), like rooms.
      const { game: g } = replay(
        current.moves,
        variantOf(current),
        current.fen
      );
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    engine,
    game?.clocks,
    game?.id,
    game?.turnStartedAt,
    playing,
    setGame,
    turn,
  ]);

  // Result jingle (not for a finished game found on load).
  useCueOnChange(
    !loaded
      ? undefined
      : game && outcome
        ? `${game.id}:${outcome.result}`
        : null,
    outcome && game ? resultCue(outcome.result, game.human) : null,
    animating
  );
  // Test hook: click a board square without raycasting.
  useEffect(
    () =>
      exposeTestHook("__pg", {
        click: board.onSquareClick,
        state: () => {
          const s = gameRef.current;
          const r = cache.get(s?.moves ?? [], variantOf(s), s?.fen);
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
      }),
    [board.onSquareClick, engine, cache, sceneRef]
  );

  return {
    game,
    loaded,
    setupOpen,
    settings,
    variant,
    words,
    levelText,
    replayed,
    turn,
    human,
    computer,
    outcome,
    over,
    playing,
    level,
    thinking,
    hinting,
    lastInfo,
    toast,
    canUndo,
    classicOnly,
    setClassicOnly,
    levelOpen,
    setLevelOpen,
    newGameOpen,
    setNewGameOpen,
    resultPeek,
    setResultPeek,
    board,
    showGame,
    undo,
    hint,
    resign,
    startGame,
    previewVariant,
    endGame,
    changeLevel,
  };
}

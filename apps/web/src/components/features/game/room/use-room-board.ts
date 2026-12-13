import { variantOf } from "@papergenerals/game";
import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { playCue, resultCue, useGameAudio, useVoicePreset } from "@/game/audio";
import { ReplayCache } from "@/game/replay-cache";
import type { useRoom } from "@/game/use-room";
import { exposeTestHook } from "@/lib/test-hooks";
import { useGameBoard } from "../board/use-game-board";

const CLASSIC = { r: null, b: null };

/**
 * The room's board follows confirmed moves. Spectators and players after a
 * game can step back locally; the live score keeps growing behind the replay.
 */
export function useRoomBoard(
  { state, getState, move, subscribe }: ReturnType<typeof useRoom>,
  classicOnly: boolean
) {
  const variant = variantOf(state?.settings);
  const canReplay = !!state && (!state.you.side || state.status !== "playing");
  const [viewPly, setViewPly] = useState<number | null>(null);
  const [behind, setBehind] = useState(false);
  // Board callbacks and successive key presses read the cursor synchronously.
  const viewRef = useRef<number | null>(null);

  // Incremental: each new move plays just one move, not the whole game.
  const cache = useMemo(() => new ReplayCache(), []);
  const { game } = useMemo(
    () => cache.get(state?.moves ?? [], variant),
    [cache, state?.moves, variant]
  );
  const records = game.moves;
  const designs =
    !classicOnly && state?.settings.allowCustomPieces ? state.designs : CLASSIC;
  useGameAudio(state?.status === "playing");
  const voiceOf = useVoicePreset(designs, state?.you.side ?? null);
  const board = useGameBoard({
    cache,
    designs,
    voiceOf,
    position: () => {
      const s = getState();
      if (!s) return null;
      const ply = viewRef.current;
      return {
        moves: ply === null ? s.moves : s.moves.slice(0, ply),
        variant: variantOf(s.settings),
      };
    },
    player: () => {
      const s = getState();
      if (!s || s.status !== "playing" || !s.you.side) return null;
      return {
        moves: s.moves,
        variant: variantOf(s.settings),
        side: s.you.side,
      };
    },
    play: (m, ply) => move(m.from ? [...m.from] : null, [...m.to], ply, m),
  });
  const {
    animating,
    animateMove,
    clearPromotion,
    resync,
    onSquareClick,
    sceneRef,
  } = board;

  useEffect(
    () =>
      subscribe((e) => {
        if (e.type === "resync") {
          resync();
        } else if (e.type === "moved") {
          if (viewRef.current !== null) {
            setBehind(true);
            return;
          }
          clearPromotion();
          const s = getState();
          const after = s
            ? cache.get(s.moves.slice(0, e.ply), variantOf(s.settings)).game
            : null;
          animateMove(e.move, after);
        } else if (e.type === "ended") {
          const s = getState();
          if (s?.result) {
            const cue = resultCue(s.result, s.you.side);
            animating.current = animating.current.then(() => playCue(cue));
          }
        }
      }),
    [subscribe, getState, cache, resync, clearPromotion, animateMove, animating]
  );

  useEffect(() => {
    exposeTestHook("__pg", {
      click: onSquareClick,
      state: getState,
      scene: () => sceneRef.current,
    });
    return () => exposeTestHook("__pg", undefined);
  }, [onSquareClick, getState, sceneRef]);

  /** Look at the position after `ply` (null / the last one: live). */
  const view = (ply: number | null) => {
    const prev = viewRef.current ?? records.length;
    const next =
      ply === null || ply >= records.length ? null : Math.max(0, ply);
    viewRef.current = next;
    setViewPly(next);
    if (next === null) setBehind(false);
    const to = next ?? records.length;
    if (state && to === prev + 1 && records[prev]) {
      const after = cache.get(state.moves.slice(0, to), variant).game;
      animateMove(records[prev], after);
    } else resync();
  };
  useEffect(() => {
    if (viewRef.current === null) return;
    viewRef.current = null;
    setViewPly(null);
    setBehind(false);
    resync();
  }, [state?.round, canReplay, resync]);

  const step = useEffectEvent((e: KeyboardEvent) => {
    const el = e.target as HTMLElement | null;
    if (el?.closest("input, textarea, [contenteditable]")) return;
    const at = viewRef.current ?? records.length;
    if (e.key === "ArrowLeft" && at > 0) view(at - 1);
    else if (e.key === "ArrowRight" && viewRef.current !== null) view(at + 1);
    else return;
    e.preventDefault();
  });
  useEffect(() => {
    if (!canReplay) return;
    const onKey = (e: KeyboardEvent) => step(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [canReplay]);

  const shogiHands =
    variant === "shogi" && state
      ? (viewPly === null
          ? game
          : cache.get(state.moves.slice(0, viewPly), variant).game
        ).hands
      : undefined;
  return {
    board,
    variant,
    turn: game.turn,
    records,
    shogiHands,
    canReplay,
    view,
    viewPly,
    behind,
  };
}

import {
  type GameResult,
  type PieceSetDesigns,
  type PieceType,
  setPieceTypeOf,
  type Side,
  type SoundPresetId,
  soundPresetOf,
  type VariantGame,
} from "@papergenerals/game";
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { audio, type Cue } from "./engine";
import {
  type AudioSettings,
  DEFAULT_AUDIO_SETTINGS,
  getAudioSettings,
  subscribeAudioSettings,
} from "./settings";

/** Current sound settings (defaults during SSR / hydration). */
export function useAudioSettings(): AudioSettings {
  return useSyncExternalStore(
    subscribeAudioSettings,
    getAudioSettings,
    () => DEFAULT_AUDIO_SETTINGS
  );
}

/**
 * Game screens: install the engine and fetch the samples (when sound is on).
 * The background loop plays while `music` is true — only during a game in
 * progress (not on the home page, the waiting room or the result sheet); it
 * starts after the first click on the page (autoplay policy).
 */
export function useGameAudio(music: boolean) {
  useEffect(() => {
    audio.install();
    audio.preload();
  }, []);
  useEffect(() => {
    if (!music) return;
    audio.wantMusic(true);
    return () => audio.wantMusic(false);
  }, [music]);
}

export const playCue = (cue: Cue) => audio.play(cue);

export interface MovingPiece {
  type: PieceType;
  side: Side;
  /** Captured piece type, if any. */
  captured: PieceType | null;
  /** Gives check (and the game goes on). */
  check: boolean;
}

/** The last move of `game` (a replay that includes it), for its sounds. */
export function movingPieceOf(game: VariantGame): MovingPiece | null {
  const rec = game.moves[game.moves.length - 1];
  const p = rec && game.board[rec.to[1]]?.[rec.to[0]];
  if (!rec || !p) return null;
  return {
    type: p.type,
    side: p.side,
    captured: rec.captured,
    // A mate ends the game: the result jingle plays instead.
    check: rec.check && !game.result,
  };
}

/** The jingle for a finished game, from the viewer's seat. */
export function resultCue(
  result: GameResult,
  viewer: Side | null
): "win" | "lose" | "draw" {
  if (result === "draw" || !viewer) return "draw";
  return result === viewer ? "win" : "lose";
}

/**
 * A move's sounds: the mover's voice now (call when its animation starts),
 * then the returned callback plays the landing / capture and the 将军 sting —
 * pass it as `onLand` to `BoardScene.playMove`.
 */
export function moveSounds(m: MovingPiece, preset: SoundPresetId) {
  // Voices belong to set slots; a piece without one (the chess queen until
  // phase ⑥) just lands.
  const voice = setPieceTypeOf(m.type);
  if (voice) audio.pieceVoice(voice, m.side, preset, !!m.captured);
  return () => {
    audio.play(m.captured ? "capture" : "land");
    if (m.check) setTimeout(() => audio.play("check"), 180);
  };
}

/**
 * The voice preset of a side's piece: their set's choice, or the classic
 * voice when 「棋子用经典声音」 is on and the side is not mine.
 */
export function useVoicePreset(
  designs: Record<Side, PieceSetDesigns | null>,
  mySide: Side | null
) {
  const { classicVoices } = useAudioSettings();
  const ref = useRef({ designs, mySide, classicVoices });
  useEffect(() => {
    ref.current = { designs, mySide, classicVoices };
  }, [designs, mySide, classicVoices]);
  return useCallback((side: Side, type: PieceType): SoundPresetId => {
    const r = ref.current;
    if (r.classicVoices && side !== r.mySide) return "default";
    return soundPresetOf(r.designs[side], type);
  }, []);
}

/** Soft tick each second of my last 10 s (only while it is my turn). */
export function useClockTick(msLeft: number | null, active: boolean) {
  const last = useRef<number | null>(null);
  const sec = msLeft === null ? null : Math.ceil(msLeft / 1000);
  useEffect(() => {
    if (!active || sec === null || sec > 10 || sec <= 0) {
      last.current = null;
      return;
    }
    if (last.current !== sec) audio.play("tick");
    last.current = sec;
  }, [active, sec]);
}

/**
 * Plays `cue` when `key` changes to a new non-null value — not for the value
 * found on load (`undefined` = not loaded yet), e.g. a new chat line.
 */
export function useCueOnChange(
  key: string | number | null | undefined,
  cue: Cue | null,
  /** Wait for this (e.g. the running move animation) before playing. */
  after?: { current: Promise<unknown> }
) {
  const prev = useRef<string | number | null | undefined>(undefined);
  useEffect(() => {
    if (key === undefined) return;
    const was = prev.current;
    prev.current = key;
    if (was === undefined || key === null || key === was || !cue) return;
    if (after) void after.current.then(() => audio.play(cue));
    else audio.play(cue);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}

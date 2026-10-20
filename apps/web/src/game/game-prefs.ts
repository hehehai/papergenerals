/**
 * Preferences of the game screens (rooms and 人机), kept on this device and
 * synced with a signed-in person's account (STORAGE_KEYS.gamePrefs, see
 * lib/prefs-sync.ts): 「只看经典棋子」 (show classic pieces instead of the
 * players' sets).
 */
import { useCallback, useEffect, useState } from "react";
import {
  PREFS_APPLIED_EVENT,
  readJson,
  STORAGE_KEYS,
  writeJson,
} from "@/lib/storage";

export interface GamePrefs {
  classicOnly: boolean;
}

export const DEFAULT_GAME_PREFS: GamePrefs = { classicOnly: false };

export function readGamePrefs(): GamePrefs {
  const raw = readJson(STORAGE_KEYS.gamePrefs) as Partial<GamePrefs> | null;
  return {
    classicOnly:
      typeof raw?.classicOnly === "boolean"
        ? raw.classicOnly
        : DEFAULT_GAME_PREFS.classicOnly,
  };
}

export const writeGamePrefs = (prefs: GamePrefs) =>
  writeJson(STORAGE_KEYS.gamePrefs, prefs);

/** 「只看经典棋子」 as state (kept and synced). */
export function useClassicOnly() {
  const [value, setValue] = useState(() =>
    typeof window === "undefined" ? false : readGamePrefs().classicOnly
  );
  useEffect(() => {
    const onApplied = (e: Event) => {
      if ((e as CustomEvent<string[]>).detail?.includes(STORAGE_KEYS.gamePrefs))
        setValue(readGamePrefs().classicOnly);
    };
    window.addEventListener(PREFS_APPLIED_EVENT, onApplied);
    return () => window.removeEventListener(PREFS_APPLIED_EVENT, onApplied);
  }, []);
  const set = useCallback((next: boolean | ((v: boolean) => boolean)) => {
    setValue((v) => {
      const value = typeof next === "function" ? next(v) : next;
      writeGamePrefs({ ...readGamePrefs(), classicOnly: value });
      return value;
    });
  }, []);
  return [value, set] as const;
}

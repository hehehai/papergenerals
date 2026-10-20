/** 专注设置 as React state, kept on this device (game/focus-prefs.ts). */
import { useCallback, useEffect, useState } from "react";
import { PREFS_APPLIED_EVENT, STORAGE_KEYS } from "@/lib/storage";
import {
  DEFAULT_FOCUS,
  type FocusPrefs,
  readFocusPrefs,
  writeFocusPrefs,
} from "@/game/focus-prefs";

export function useFocusPrefs() {
  // Rooms render on the client only: storage is there on the first render.
  const [prefs, setPrefs] = useState<FocusPrefs>(() =>
    typeof window === "undefined" ? DEFAULT_FOCUS : readFocusPrefs()
  );
  // The account's settings arrived (lib/prefs-sync.ts).
  useEffect(() => {
    const onApplied = (e: Event) => {
      if ((e as CustomEvent<string[]>).detail?.includes(STORAGE_KEYS.roomFocus))
        setPrefs(readFocusPrefs());
    };
    window.addEventListener(PREFS_APPLIED_EVENT, onApplied);
    return () => window.removeEventListener(PREFS_APPLIED_EVENT, onApplied);
  }, []);
  const update = useCallback((change: Partial<FocusPrefs>) => {
    setPrefs((p) => {
      const next = { ...p, ...change };
      writeFocusPrefs(next);
      return next;
    });
  }, []);
  return [prefs, update] as const;
}

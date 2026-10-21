/**
 * Small shared bits of the in-game HUD (rooms and 人机): side ink colours,
 * captures per side, the round number, the wide-layout breakpoint and a
 * self-hiding toast.
 */
import type { MoveRecord, PieceType, Side } from "@papergenerals/game";
import { useEffect, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";

/**
 * Ink of the two sides on the paper HUD (mockup 03; darker than the game's
 * `SIDE_INK`, the pencil colour of pieces and strokes).
 */
export const PAPER_INK: Record<Side, string> = { r: "#b8401f", b: "#2a3488" };

/** Pieces each side has captured (red's list holds black pieces). */
export function capturesBy(records: readonly MoveRecord[]) {
  const out: Record<Side, PieceType[]> = { r: [], b: [] };
  records.forEach((m, i) => {
    if (m.captured) out[i % 2 === 0 ? "r" : "b"].push(m.captured);
  });
  return out;
}

/** 第 N 回合 of the move about to be played. */
export const roundOf = (plies: number) => Math.floor(plies / 2) + 1;

/** Desktop HUD layout (side columns) from the `lg` breakpoint up. */
export function useWideLayout() {
  return useMediaQuery("(min-width: 1024px)");
}

/** Auto-hiding toast state. */
export function useToast(ms = 2200) {
  const [toast, setToast] = useState<{
    id: number;
    text: string;
    ms?: number;
  } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.ms ?? ms);
    return () => clearTimeout(t);
  }, [toast, ms]);
  return [
    toast,
    /** Show `text` (for `forMs`, default the hook's `ms`). */
    (text: string, forMs?: number) =>
      setToast({ id: Date.now(), text, ms: forMs }),
  ] as const;
}

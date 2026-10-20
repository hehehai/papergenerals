import { type RefObject, useEffect, useState } from "react";
import { type SafeInsets, sameInsets, ZERO_INSETS } from "@/game/view-framing";

export type BoardInsetSide = "left" | "right" | "top" | "bottom";

/**
 * Mark a HUD panel that covers the board: `<div {...boardInset("left")}>`.
 * The board is framed in the screen area left free by all marked panels.
 */
export const boardInset = (side: BoardInsetSide) => ({
  "data-board-inset": side,
});

export interface BoardLayout {
  insets: SafeInsets;
  /** Size of the board element (px). */
  width: number;
  height: number;
}

const EMPTY: BoardLayout = { insets: ZERO_INSETS, width: 0, height: 0 };

/**
 * Measures the HUD panels marked with `data-board-inset` among the board's
 * siblings (they mount / unmount with the HUD): how far they reach into the
 * board along each edge, in px.
 */
export function useBoardInsets(
  boardRef: RefObject<HTMLElement | null>,
  enabled: boolean
): BoardLayout {
  const [layout, setLayout] = useState<BoardLayout>(EMPTY);
  useEffect(() => {
    const board = boardRef.current;
    if (!enabled || !board) {
      setLayout(EMPTY);
      return;
    }
    const root = board.parentElement ?? board;
    const observed = new Set<Element>();
    let raf = 0;
    const measure = () => {
      raf = 0;
      const box = board.getBoundingClientRect();
      const next = { ...ZERO_INSETS };
      const panels = root.querySelectorAll<HTMLElement>("[data-board-inset]");
      for (const el of observed)
        if (!el.isConnected) {
          resize.unobserve(el);
          observed.delete(el);
        }
      for (const el of panels) {
        if (!observed.has(el)) {
          resize.observe(el);
          observed.add(el);
        }
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        switch (el.dataset.boardInset as BoardInsetSide) {
          case "left":
            next.left = Math.max(next.left, r.right - box.left);
            break;
          case "right":
            next.right = Math.max(next.right, box.right - r.left);
            break;
          case "top":
            next.top = Math.max(next.top, r.bottom - box.top);
            break;
          case "bottom":
            next.bottom = Math.max(next.bottom, box.bottom - r.top);
            break;
        }
      }
      for (const k of ["left", "right", "top", "bottom"] as const)
        next[k] = Math.max(0, Math.round(next[k]));
      const width = Math.round(box.width);
      const height = Math.round(box.height);
      setLayout((prev) =>
        sameInsets(prev.insets, next) &&
        prev.width === width &&
        prev.height === height
          ? prev
          : { insets: next, width, height }
      );
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(board);
    // HUD panels come and go with the game state.
    const mutations = new MutationObserver(schedule);
    mutations.observe(root, { childList: true, subtree: true });
    measure();
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      mutations.disconnect();
    };
  }, [boardRef, enabled]);
  return layout;
}

import type {
  CaptureAnim,
  IdleAnim,
  PieceDesign,
  SetPieceType,
  Side,
  Variant,
} from "@papergenerals/game";
import { useCallback, useEffect, useRef, useState } from "react";
import type { PiecePreview } from "@/game/piece-preview";
import { exposeTestHook } from "@/lib/test-hooks";

/**
 * The workshop's 3D preview of the current piece (three.js, loaded lazily).
 * One instance lives in a detached element that each tab's layout mounts
 * into its own slot (`slot`), so switching tabs keeps the same WebGL
 * context. It shows whatever is current once loaded — the account's set
 * may have arrived meanwhile.
 */
export function usePiecePreview(now: {
  type: SetPieceType;
  side: Side;
  current: PieceDesign | null;
  variant: Variant;
  idle: IdleAnim;
  /** Redraw when the fonts arrive. */
  fontsReady: boolean;
}) {
  const preview = useRef<PiecePreview | null>(null);
  const [host] = useState(() => {
    if (typeof document === "undefined") return null;
    const el = document.createElement("div");
    el.style.width = "100%";
    el.style.height = "100%";
    return el;
  });
  const slot = useCallback(
    (el: HTMLDivElement | null) => {
      if (el && host) el.appendChild(host);
    },
    [host]
  );
  const latest = useRef(now);
  latest.current = now;
  useEffect(() => {
    let disposed = false;
    void import("@/game/piece-preview").then(({ PiecePreview }) => {
      if (disposed || !host) return;
      preview.current = new PiecePreview(host);
      exposeTestHook("__pgPreview", preview.current);
      const n = latest.current;
      preview.current.show(n.type, n.side, n.current, n.variant);
      preview.current.setIdle(n.idle);
    });
    return () => {
      disposed = true;
      preview.current?.dispose();
      preview.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { type, side, current, variant, idle, fontsReady } = now;
  useEffect(() => {
    preview.current?.show(type, side, current, variant);
  }, [type, side, current, fontsReady, variant]);
  useEffect(() => {
    preview.current?.setIdle(idle);
  }, [idle]);
  /** Play a capture effect on the preview. */
  const playCapture = useCallback(
    (anim: CaptureAnim) => void preview.current?.playCapture(anim),
    []
  );
  return { slot, playCapture };
}

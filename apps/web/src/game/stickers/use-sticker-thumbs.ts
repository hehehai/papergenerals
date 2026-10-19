/**
 * `useStickerThumbs(first, start)`: the palette thumbnails, drawn a few at a
 * time in the background (each takes ~20–50 ms) instead of all at once on
 * the page's first render — `first` (the tab on screen, the placed stickers)
 * before the rest. Nothing is drawn until `start` (e.g. after the big avatar
 * preview), so the page shows what matters first.
 */
import { STICKER_IDS, type StickerId } from "@papergenerals/game";
import { useEffect, useState } from "react";
import { hasStickerThumb, stickerThumb } from "./index";

export function useStickerThumbs(
  first: readonly StickerId[],
  start = true
): (id: StickerId) => string | null {
  const [, setDrawn] = useState(0);
  const firstKey = first.join(",");
  useEffect(() => {
    if (!start) return;
    const order = [...new Set([...first, ...STICKER_IDS])].filter(
      (id) => !hasStickerThumb(id)
    );
    if (!order.length) return;
    const firstSet = new Set(first);
    let timer = 0;
    let shown = performance.now();
    const step = () => {
      const t0 = performance.now();
      // ~12 ms per task (at least one sticker) keeps the page responsive.
      do stickerThumb(order.shift()!);
      while (order.length && performance.now() - t0 < 12);
      // Re-render the palette now and then (not after every sticker), and
      // as soon as the ones on screen are all there.
      const firstDone =
        firstSet.size > 0 && [...firstSet].every((id) => hasStickerThumb(id));
      if (firstDone) firstSet.clear();
      const now = performance.now();
      if (firstDone || !order.length || now - shown > 150) {
        shown = now;
        setDrawn((n) => n + 1);
      }
      if (order.length) timer = window.setTimeout(step, 0);
    };
    timer = window.setTimeout(step, 0);
    return () => clearTimeout(timer);
    // `first` is captured by its key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firstKey, start]);
  return (id) => (hasStickerThumb(id) ? stickerThumb(id) : null);
}

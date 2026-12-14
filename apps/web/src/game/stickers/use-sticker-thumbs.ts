/** Draw just the visible palette (and placed stickers), in short batches. */
import type { StickerId } from "@papergenerals/game";
import { useCallback, useEffect, useState } from "react";
import { hasStickerThumb, stickerThumb } from "./index";

export function useStickerThumbs(
  ids: readonly StickerId[],
  start = true
): (id: StickerId) => string | null {
  const [drawn, setDrawn] = useState(0);
  const key = ids.join(",");
  useEffect(() => {
    if (!start) return;
    const order = [...new Set(ids)].filter((id) => !hasStickerThumb(id));
    if (!order.length) return;
    let timer = 0;
    let shown = performance.now();
    const step = () => {
      const t0 = performance.now();
      // ~12 ms per task (at least one sticker) keeps the page responsive.
      do stickerThumb(order.shift()!);
      while (order.length && performance.now() - t0 < 12);
      // Re-render periodically and when this tab is complete.
      const now = performance.now();
      if (!order.length || now - shown > 150) {
        shown = now;
        setDrawn((n) => n + 1);
      }
      if (order.length) timer = window.setTimeout(step, 0);
    };
    timer = window.setTimeout(step, 0);
    return () => clearTimeout(timer);
    // `ids` is captured by its key
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, start]);
  // Consumers may memoize the palette by lookup function identity.
  return useCallback(
    (id: StickerId) => (hasStickerThumb(id) ? stickerThumb(id) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [drawn]
  );
}

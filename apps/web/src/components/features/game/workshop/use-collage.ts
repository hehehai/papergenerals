import type {
  PieceDesign,
  PieceSetDesigns,
  SetPieceType,
  Side,
} from "@papergenerals/game";
import { type Dispatch, type SetStateAction, useEffect, useState } from "react";
import {
  collageKey,
  prepareCollage,
  type PreparedCollage,
  renderCollageArt,
} from "@/game/image-layers";

/**
 * The image planes of the current piece's collage (its picture and image
 * layers, drawn under / over the strokes on the canvas), or null while they
 * are prepared (or when there is no collage).
 */
export function useCollagePlanes(
  current: PieceDesign | null,
  type: SetPieceType,
  side: Side,
  onError: () => void
): PreparedCollage | null {
  const planesKey = JSON.stringify([
    type,
    side,
    current?.collage?.base,
    current?.collage?.images.map((layer) => [
      layer.id,
      layer.source,
      layer.mask,
    ]),
  ]);
  const [planes, setPlanes] = useState<
    (PreparedCollage & { key: string }) | null
  >(null);
  useEffect(() => {
    if (!current?.collage) return;
    let live = true;
    prepareCollage(current, type, side)
      .then((p) => {
        if (live) setPlanes({ key: planesKey, ...p });
      })
      .catch(() => {
        if (live) onError();
      });
    return () => {
      live = false;
    };
    // Strokes are drawn synchronously over these image planes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planesKey]);
  return planes?.key === planesKey ? planes : null;
}

/**
 * Keep each collage piece's rendered picture (what the board shows) up to
 * date, a moment after its collage or strokes change. Derived pictures are
 * not edits: they do not enter the undo history.
 */
export function useCollageRenders(
  designs: PieceSetDesigns,
  setDesigns: Dispatch<SetStateAction<PieceSetDesigns>>,
  onError: () => void
) {
  const collageRevision = JSON.stringify(
    Object.entries(designs.pieces)
      .filter(([, d]) => d?.collage)
      .map(([t, d]) => collageKey(d!, t as SetPieceType))
  );
  useEffect(() => {
    let live = true;
    const timer = window.setTimeout(() => {
      for (const [slot, design] of Object.entries(designs.pieces)) {
        if (!design?.collage) continue;
        const t = slot as SetPieceType,
          key = collageKey(design, t);
        renderCollageArt(design, t)
          .then((art) => {
            if (!live) return;
            setDesigns((d) => {
              const now = d.pieces[t];
              if (
                !now?.collage ||
                collageKey(now, t) !== key ||
                JSON.stringify(now.art) === JSON.stringify(art)
              )
                return d;
              return {
                ...d,
                pieces: { ...d.pieces, [t]: { ...now, art, display: "paper" } },
              };
            });
          })
          .catch(() => {
            if (live) onError();
          });
      }
    }, 160);
    return () => {
      live = false;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collageRevision]);
}

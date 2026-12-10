import {
  aiArtUrlOf,
  type PieceArt,
  type SetPieceType,
  type Side,
} from "@papergenerals/game";
import { useEffect, useState } from "react";
import type { PaperCutout } from "@/game/cutout";
import { useGameVariant } from "@/game/game-variant";
import { shogiBaseOf } from "@/game/shogi-stickers";

/**
 * The 2D cut-out of a piece's picture: a built-in character (drawn on the
 * client), the default Shogi colored-pencil sticker, or an AI picture (loaded
 * lazily with three.js).
 */
export function usePaperCutout(
  art: PieceArt | null,
  type: SetPieceType,
  side: Side
) {
  const variant = useGameVariant();
  const isShogiSticker =
    variant === "shogi" &&
    art?.kind === "builtin" &&
    art.id === "forest" &&
    !!shogiBaseOf(type);
  const key = !art
    ? null
    : isShogiSticker
      ? `shogi-sticker|${type}|${side}`
      : art.kind === "builtin"
        ? `builtin|${art.id}|${type}|${side}`
        : aiArtUrlOf(art, side);
  const [cut, setCut] = useState<{ key: string; cutout: PaperCutout } | null>(
    null
  );
  useEffect(() => {
    if (!art || !key) return;
    let live = true;
    const load = isShogiSticker
      ? import("@/game/shogi-stickers").then(({ loadShogiStickerCutout }) =>
          loadShogiStickerCutout(type, side)
        )
      : art.kind === "builtin"
        ? Promise.all([
            import("@/game/sets"),
            import("@/game/sets/cutout"),
          ]).then(async ([{ loadSet }, { characterCutout }]) =>
            characterCutout(await loadSet(art.id), type, side)
          )
        : import("@/game/paper3d")
            .then(({ loadPaperArt }) => loadPaperArt(key))
            .then((a) => a.cutout);
    void load
      .then((cutout) => live && setCut({ key, cutout }))
      .catch(() => undefined);
    return () => {
      live = false;
    };
    // `key` covers art, variant, type and side
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return key && cut?.key === key ? cut.cutout : null;
}

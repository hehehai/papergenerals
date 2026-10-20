import type { BuiltinArtId, SetPieceType, Side } from "@papergenerals/game";
import { useEffect, useState } from "react";
import { useGameWords } from "@/game/game-words";
import { slotChar } from "@/game/piece-names";

/**
 * PNG data URL of a built-in character (paper cut-out with its white
 * border), 森林套装 by default, at most `px` device pixels on its longer
 * side. Drawn on the client once per set + type + side (+ size) and cached;
 * loads rough.js and the set's chunk lazily.
 */
export async function pieceCharacterUrl(
  type: SetPieceType,
  side: Side,
  set: BuiltinArtId = "forest",
  px?: number
): Promise<string> {
  const [{ loadSet }, { characterUrl }] = await Promise.all([
    import("@/game/sets"),
    import("@/game/sets/cutout"),
  ]);
  return characterUrl(await loadSet(set), type, side, px);
}

/** The character's paper cut-out itself (to draw on another canvas). */
export async function pieceCharacterCanvas(
  type: SetPieceType,
  side: Side,
  set: BuiltinArtId = "forest"
): Promise<HTMLCanvasElement> {
  const [{ loadSet }, { characterCutout }] = await Promise.all([
    import("@/game/sets"),
    import("@/game/sets/cutout"),
  ]);
  return characterCutout(await loadSet(set), type, side).front;
}

/** Device pixels for a box of `size` CSS px (× DPR, at most 2, in steps). */
const characterPx = (size: number) => {
  const dpr = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
  return Math.ceil((size * dpr) / 16) * 16;
};

export interface PieceCharacterProps {
  type: SetPieceType;
  side: Side;
  /** Box size in CSS px (the character is fitted in, standing on the bottom). */
  size?: number;
  className?: string;
  /** Accessible label; defaults to the piece's character (帅, 卒, 后…). */
  label?: string;
  /** Which built-in character set (default 森林套装). */
  set?: BuiltinArtId;
}

/**
 * A piece's built-in character as a 2D illustration — the same art the 3D
 * board stands up as paper standees (player cards, results, avatars…).
 * Renders an empty box on the server and until the art is ready.
 */
export function PieceCharacter({
  type,
  side,
  size = 64,
  className,
  label,
  set = "forest",
}: PieceCharacterProps) {
  const [src, setSrc] = useState<string | null>(null);
  const chessWords = useGameWords("chess");
  useEffect(() => {
    let live = true;
    void pieceCharacterUrl(type, side, set, characterPx(size)).then(
      (u) => live && setSrc(u)
    );
    return () => {
      live = false;
    };
  }, [type, side, set, size]);
  return (
    <span
      className={`inline-flex shrink-0 items-end justify-center ${className ?? ""}`}
      style={{ width: size, height: size }}
      data-piece-character={`${side}${type}`}
      data-character-set={set}
    >
      {src && (
        <img
          src={src}
          alt={
            label ??
            (type === "Q" ? chessWords.piece("Q") : slotChar(type, side))
          }
          draggable={false}
          className="max-h-full max-w-full object-contain"
        />
      )}
    </span>
  );
}

import type { PieceType, Side } from "@papergenerals/game";
import { PIECE_NAMES } from "@papergenerals/game";
import { useEffect, useState } from "react";

/**
 * PNG data URL of a 森林套装 character (paper cut-out with its white border).
 * Drawn on the client once per type + side and cached; loads rough.js lazily.
 */
export async function pieceCharacterUrl(
  type: PieceType,
  side: Side
): Promise<string> {
  const { forestCharacterUrl } = await import("@/game/forest-set");
  return forestCharacterUrl(type, side);
}

export interface PieceCharacterProps {
  type: PieceType;
  side: Side;
  /** Box size in CSS px (the character is fitted in, standing on the bottom). */
  size?: number;
  className?: string;
  /** Accessible label; defaults to the piece's character (帅, 卒…). */
  label?: string;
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
}: PieceCharacterProps) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    void pieceCharacterUrl(type, side).then((u) => live && setSrc(u));
    return () => {
      live = false;
    };
  }, [type, side]);
  return (
    <span
      className={`inline-flex shrink-0 items-end justify-center ${className ?? ""}`}
      style={{ width: size, height: size }}
      data-piece-character={`${side}${type}`}
    >
      {src && (
        <img
          src={src}
          alt={label ?? PIECE_NAMES[side][type]}
          draggable={false}
          className="max-h-full max-w-full object-contain"
        />
      )}
    </span>
  );
}

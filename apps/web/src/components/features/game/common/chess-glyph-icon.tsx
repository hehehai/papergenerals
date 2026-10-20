import type { ChessPieceType, Side } from "@papergenerals/game";
import { SIDE_INK } from "@papergenerals/game";
import { chessGlyphSvgPaths, glyphHollow } from "@/game/chess-glyphs";

const DEEP: Record<Side, string> = { r: "#b02a10", b: "#24308a" };

/**
 * A chess piece silhouette as SVG (the classic discs' drawing, game/
 * chess-glyphs.ts): White hollow, Black solid, in the side's ink.
 */
export function ChessGlyphIcon({
  type,
  side,
  className,
  title,
}: {
  type: ChessPieceType;
  side: Side;
  className?: string;
  title?: string;
}) {
  const { fill, lines, dots } = chessGlyphSvgPaths(type);
  const hollow = glyphHollow(side);
  const ink = DEEP[side];
  const inner = hollow ? ink : "#fff6e6";
  return (
    <svg
      aria-hidden={title ? undefined : true}
      className={className}
      role={title ? "img" : undefined}
      viewBox="0 0 100 100"
    >
      {title && <title>{title}</title>}
      <path
        d={fill}
        fill={hollow ? "#fffaf0" : SIDE_INK[side]}
        stroke={ink}
        strokeLinejoin="round"
        strokeWidth={4.5}
      />
      {lines && (
        <path
          d={lines}
          fill="none"
          stroke={inner}
          strokeLinecap="round"
          strokeWidth={3.5}
        />
      )}
      {dots && <path d={dots} fill={inner} />}
    </svg>
  );
}

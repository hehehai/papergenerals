/**
 * Small piece pictures for tables (piece values, the rules pages' 「棋子一览」):
 * a chess piece as the classic silhouette, a xiangqi piece as a red disc
 * with its character — the same look as the diagrams.
 */
import { type ChessPieceType, PIECE_NAMES } from "@papergenerals/game";
import { chessGlyphSvgPaths, glyphHollow } from "@/game/chess-glyphs";

const INK = "#b02a10";

/** A white chess piece as on our boards (the classic silhouette). */
export function ChessIcon({ type }: { type: ChessPieceType }) {
  const { fill, lines, dots } = chessGlyphSvgPaths(type);
  const hollow = glyphHollow("r");
  return (
    <svg aria-hidden="true" className="size-10 shrink-0" viewBox="0 0 100 100">
      <path
        d={fill}
        fill={hollow ? "#ffffff" : INK}
        stroke={INK}
        strokeLinejoin="round"
        strokeWidth={4.5}
      />
      {lines && (
        <path
          d={lines}
          fill="none"
          stroke={INK}
          strokeLinecap="round"
          strokeWidth={3.5}
        />
      )}
      {dots && <path d={dots} fill={INK} />}
    </svg>
  );
}

/**
 * A xiangqi disc with its character (the classic pieces): red by default,
 * `side="b"` for Black's character in blue ink, as on our boards.
 */
export function XiangqiIcon({
  type,
  side = "r",
}: {
  type: keyof (typeof PIECE_NAMES)["r"];
  side?: "r" | "b";
}) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full border-2 bg-white font-brush text-[1.45rem] leading-none ${
        side === "r"
          ? "border-[#b02a10] text-[#b02a10] shadow-[inset_0_0_0_3px_#fff,inset_0_0_0_4px_rgb(176_42_16/0.55)]"
          : "border-[#24308a] text-[#24308a] shadow-[inset_0_0_0_3px_#fff,inset_0_0_0_4px_rgb(36_48_138/0.55)]"
      }`}
    >
      {PIECE_NAMES[side][type]}
    </span>
  );
}

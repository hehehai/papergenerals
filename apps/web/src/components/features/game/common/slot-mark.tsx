import type { SetPieceType, Side } from "@papergenerals/game";
import { useGameVariant } from "@/game/game-variant";
import { chessTypeOf, shogiSlotOf, slotChar } from "@/game/piece-names";
import { cn } from "@/lib/utils";
import { ChessGlyphIcon } from "./chess-glyph-icon";
import { ShogiPieceIcon } from "./shogi-piece-icon";

/**
 * A set slot's mark in the current game (`GameVariantProvider`): the 汉字 in
 * the brush font for xiangqi (帅 / 将, 后 for the queen), the classic
 * silhouette for chess, or the pentagonal koma for shogi.
 */
export function SlotMark({
  type,
  side,
  className,
  style,
  title,
}: {
  type: SetPieceType;
  side: Side;
  className?: string;
  style?: React.CSSProperties;
  title?: string;
}) {
  const variant = useGameVariant();
  if (variant === "shogi" && shogiSlotOf(type))
    return (
      <ShogiPieceIcon
        className={cn(
          "inline-block size-[1.2em] shrink-0 align-[-0.2em]",
          className
        )}
        side={side}
        type={type}
      />
    );
  const chess = variant === "chess" ? chessTypeOf(type) : null;
  if (chess)
    return (
      <ChessGlyphIcon
        className={cn(
          "inline-block size-[1.15em] shrink-0 align-[-0.2em]",
          className
        )}
        side={side}
        title={title}
        type={chess}
      />
    );
  return (
    <span className={cn("font-brush", className)} style={style} title={title}>
      {slotChar(type, side)}
    </span>
  );
}

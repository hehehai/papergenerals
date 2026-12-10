import {
  builtinArtOf,
  drawingDisplayOf,
  hasDrawing,
  paperArtOf,
  type PieceDesign,
  type SetPieceType,
} from "@papergenerals/game";
import { useCallback } from "react";
import { useIntlayer } from "react-intlayer";
import { useGameVariant } from "@/game/game-variant";
import { useGameWords } from "@/game/game-words";
import { slotChar, slotShortName } from "@/game/piece-names";

/** What a tile shows as its status. */
export type PieceStatus = "drawn" | "ai" | "builtin" | "classic";

export function pieceStatusOf(d: PieceDesign | null): PieceStatus {
  if (d?.collage || d?.art?.kind === "custom") return "drawn";
  if (builtinArtOf(d)) return "builtin";
  if (paperArtOf(d)?.kind === "paper") return "ai";
  return hasDrawing(d) ? "drawn" : "classic";
}

/**
 * A piece type for labels in the page's language and the current game
 * (`GameVariantProvider`): 「马」「帅/将」 on Chinese pages, "Horse (马)" on
 * English ones; chess 「王」「后」 / "King", "Queen".
 */
export function useSlotName() {
  const words = useGameWords();
  const variant = useGameVariant();
  return useCallback(
    (t: SetPieceType) =>
      variant === "chess" || variant === "shogi"
        ? words.piece(t)
        : words.locale === "zh"
          ? slotShortName(t)
          : `${words.piece(t)} (${slotChar(t, "r")})`,
    [words, variant]
  );
}

/** 「自绘纸片」 / 「自绘铁丝」: a drawn piece's label (its display style). */
export function useDrawnLabel() {
  const { setCard: c } = useIntlayer("workshop");
  return useCallback(
    (d: PieceDesign | null) =>
      drawingDisplayOf(d) === "wire" ? c.drawnWire.value : c.drawnPaper.value,
    [c]
  );
}

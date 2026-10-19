/**
 * The variant (棋种) of the game a screen shows. Game screens (room, 人机)
 * wrap their HUD in `<GameVariantProvider value={variant}>`; game words,
 * piece tokens and move lists below read it, so components need no
 * `variant` prop. Outside a game (workshop, home) it is xiangqi.
 */
import {
  DEFAULT_VARIANT,
  type PieceType,
  type Side,
  type Variant,
  pieceLabel,
} from "@papergenerals/game";
import { createContext, useContext } from "react";

const GameVariantContext = createContext<Variant>(DEFAULT_VARIANT);

export const GameVariantProvider = GameVariantContext.Provider;

export const useGameVariant = () => useContext(GameVariantContext);

/** What a classic piece of this game shows (帅 / 将 …). */
export function usePieceLabel(): (side: Side, type: PieceType) => string {
  const variant = useGameVariant();
  return (side, type) => pieceLabel(variant, side, type);
}

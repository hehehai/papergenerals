/**
 * Every famous game, in the order of /games (beginner games first, then
 * the harder ones; inside a group, chess then xiangqi, oldest first).
 * Adding one: docs/内容页开发.md §6.
 */
import { OPERA_GAME } from "./chess/opera-game";
import { GAME_OF_THE_CENTURY } from "./chess/game-of-the-century";
import { IMMORTAL_GAME } from "./chess/immortal-game";
import { LEGAL_TRAP } from "./chess/legal-trap";
import { RETI_TARTAKOWER } from "./chess/reti-tartakower";
import { LASKER_THOMAS } from "./chess/lasker-thomas";
import type { FamousGame } from "./types";

export const FAMOUS_GAMES: FamousGame[] = [
  OPERA_GAME,
  GAME_OF_THE_CENTURY,
  IMMORTAL_GAME,
  LEGAL_TRAP,
  RETI_TARTAKOWER,
  LASKER_THOMAS,
];

export const famousGame = (variant: string, slug: string) =>
  FAMOUS_GAMES.find((g) => g.variant === variant && g.slug === slug);

export const gamePath = (g: Pick<FamousGame, "variant" | "slug">) =>
  `/games/${g.variant}/${g.slug}`;

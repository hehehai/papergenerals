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
import { DONG_XUBIN_VS_XU_YINCHUAN } from "./xiangqi/dong-xubin-vs-xu-yinchuan";
import { LI_ZHIPING_VS_LU_QIN } from "./xiangqi/li-zhiping-vs-lu-qin";
import { JUZHONGMI_HORSE_SACRIFICE } from "./xiangqi/juzhongmi-horse-sacrifice";
import type { FamousGame } from "./types";

export const FAMOUS_GAMES: FamousGame[] = [
  LEGAL_TRAP,
  OPERA_GAME,
  RETI_TARTAKOWER,
  JUZHONGMI_HORSE_SACRIFICE,
  IMMORTAL_GAME,
  LASKER_THOMAS,
  GAME_OF_THE_CENTURY,
  DONG_XUBIN_VS_XU_YINCHUAN,
  LI_ZHIPING_VS_LU_QIN,
];

export const famousGame = (variant: string, slug: string) =>
  FAMOUS_GAMES.find((g) => g.variant === variant && g.slug === slug);

export const gamePath = (g: Pick<FamousGame, "variant" | "slug">) =>
  `/games/${g.variant}/${g.slug}`;

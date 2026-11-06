/**
 * Every famous game, in the order of /games (beginner games first, then
 * the harder ones; inside a group, chess then xiangqi, oldest first).
 * Adding one: docs/内容页开发.md §6.
 */
import { OPERA_GAME } from "./chess/opera-game";
import type { FamousGame } from "./types";

export const FAMOUS_GAMES: FamousGame[] = [OPERA_GAME];

export const famousGame = (variant: string, slug: string) =>
  FAMOUS_GAMES.find((g) => g.variant === variant && g.slug === slug);

export const gamePath = (g: Pick<FamousGame, "variant" | "slug">) =>
  `/games/${g.variant}/${g.slug}`;

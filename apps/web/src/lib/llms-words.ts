import { getIntlayer } from "intlayer";
import { type AppLocale } from "@/lib/i18n";
import { FAMOUS_GAMES } from "@/content/games";

/** Keep dictionary keys literal for Intlayer. */
export function famousGames(locale: AppLocale) {
  const GAME_WORDS = {
    "opera-game": getIntlayer("game-opera-game-page", locale),
    "juzhongmi-horse-sacrifice": getIntlayer(
      "game-juzhongmi-horse-sacrifice-page",
      locale
    ),
    "li-zhiping-vs-lu-qin": getIntlayer(
      "game-li-zhiping-vs-lu-qin-page",
      locale
    ),
    "dong-xubin-vs-xu-yinchuan": getIntlayer(
      "game-dong-xubin-vs-xu-yinchuan-page",
      locale
    ),
    "lasker-thomas": getIntlayer("game-lasker-thomas-page", locale),
    "reti-tartakower": getIntlayer("game-reti-tartakower-page", locale),
    "legal-trap": getIntlayer("game-legal-trap-page", locale),
    "immortal-game": getIntlayer("game-immortal-game-page", locale),
    "game-of-the-century": getIntlayer("game-game-of-the-century-page", locale),
  };
  return FAMOUS_GAMES.map((game) => {
    const words = GAME_WORDS[game.slug as keyof typeof GAME_WORDS];
    if (!words) throw new Error(`No dictionary for the game ${game.slug}`);
    return { game, words };
  });
}

export const HEAD = {
  en: getIntlayer("llms", "en"),
  zh: getIntlayer("llms", "zh"),
  ja: getIntlayer("llms", "ja"),
};

export type Texts = ReturnType<typeof texts>;

export function texts(locale: AppLocale) {
  return {
    locale,
    h: HEAD[locale],
    home: getIntlayer("home-page", locale),
    about: getIntlayer("about-page", locale),
    faq: getIntlayer("faq-page", locale),
    learn: getIntlayer("learn-page", locale),
    rules: getIntlayer("learn-rules", locale),
    intro: getIntlayer("page-intro", locale),
    workshop: getIntlayer("workshop-page", locale),
    ai: getIntlayer("ai-page", locale),
    privacy: getIntlayer("privacy-page", locale),
    terms: getIntlayer("terms-page", locale),
    rulesXiangqi: getIntlayer("rules-xiangqi-page", locale),
    rulesChess: getIntlayer("rules-chess-page", locale),
    checkmates: getIntlayer("checkmates-xiangqi-page", locale),
    vs: getIntlayer("xiangqi-vs-chess-page", locale),
    games: getIntlayer("games-page", locale),
    kids: getIntlayer("xiangqi-for-kids-page", locale),
    parents: getIntlayer("for-parents-page", locale),
    printables: getIntlayer("printables-page", locale),
    lunar: getIntlayer("lunar-new-year-page", locale),
    puzzles: getIntlayer("puzzles-page", locale),
    press: getIntlayer("press-page", locale),
    pieces: getIntlayer("pieces-page", locale),
    chessMates: getIntlayer("checkmates-chess-page", locale),
    scholars: getIntlayer("checkmates-scholars-mate-page", locale),
    krk: getIntlayer("king-and-rook-page", locale),
    tactics: getIntlayer("tactics-chess-page", locale),
    fork: getIntlayer("tactics-fork-page", locale),
    openings: getIntlayer("openings-chess-page", locale),
  };
}

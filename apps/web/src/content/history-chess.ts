/**
 * /history-of-chess 国际象棋的历史 (project threads/57.md): the data behind
 * the page — the timeline's order and pictures, the four 「古代 vs 今天」
 * diagrams (old counsellor and elephant against today's queen and bishop),
 * the 1475 game of the poem Scachs d'amor (replay + its last move as a
 * 「试一试」) and the list of sources. Words: history-chess.content.ts.
 * Tests (content/__tests__/history-chess.test.ts): the game's SAN is our
 * rules' and ends in mate, the puzzle has one answer, the modern pieces'
 * dots are exactly their legal moves.
 */
import type { ChessPieceType } from "@papergenerals/game";
import type { BoardMark } from "@/game/board-scene";
import { cmv, cpos, sqs } from "./coords";
import type { Figure, Puzzle } from "./types";

/** Timeline entries, oldest first (words: `timeline.items.<id>`). */
export interface TimelineEntry {
  id: string;
  /** Rough year, only for sorting (the page shows the dictionary's label). */
  year: number;
  /** The little piece drawn on the line. */
  piece: ChessPieceType;
  /**
   * Has a picture: /images/content/history-chess-<id>.webp (352×352,
   * coloured-pencil style, no text; alt text in `timeline.items.<id>.alt`).
   */
  art?: boolean;
}

export const TIMELINE: TimelineEntry[] = [
  { id: "india", year: 550, piece: "P", art: true },
  { id: "persia", year: 600, piece: "K" },
  { id: "arabs", year: 750, piece: "N" },
  { id: "europe", year: 1000, piece: "R" },
  { id: "lewis", year: 1175, piece: "B" },
  { id: "alfonso", year: 1283, piece: "R" },
  { id: "queen", year: 1475, piece: "Q" },
  { id: "lucena", year: 1497, piece: "N" },
  { id: "london", year: 1851, piece: "P" },
  { id: "champion", year: 1886, piece: "K" },
  { id: "fide", year: 1924, piece: "R" },
  { id: "menchik", year: 1927, piece: "Q" },
  { id: "turing", year: 1950, piece: "P" },
  { id: "xie-jun", year: 1991, piece: "Q" },
  { id: "deep-blue", year: 1997, piece: "B", art: true },
  { id: "alphazero", year: 2017, piece: "N" },
  { id: "ding", year: 2023, piece: "K" },
  { id: "gukesh", year: 2024, piece: "K" },
];

const dots = (at: string, color: "green" | "orange" = "green"): BoardMark => ({
  kind: "dots",
  at: sqs(at),
  color,
});
const ring = (at: string, color: "orange" | "blue" = "orange"): BoardMark => ({
  kind: "ring",
  at: sqs(at),
  color,
});

/** Kings tucked away in the corners, off every line the pieces use. */
const KINGS = { white: "Kh1", black: "ka8" };

/**
 * 「古代的后和象」: the same square d4, then and now. The old pieces' dots
 * are the medieval moves (a step diagonally; a jump of two diagonally,
 * over the pawn on e5 too); the modern ones are their legal moves (test).
 */
export const OLD_COUNSELLOR: Figure = {
  id: "history-old-queen",
  variant: "chess",
  fen: cpos("w", `${KINGS.white} Qd4`, KINGS.black),
  marks: [ring("d4"), dots("c3 c5 e3 e5")],
};
export const NEW_QUEEN: Figure = {
  id: "history-new-queen",
  variant: "chess",
  fen: OLD_COUNSELLOR.fen,
  marks: [
    ring("d4"),
    dots(
      "d1 d2 d3 d5 d6 d7 d8 a4 b4 c4 e4 f4 g4 h4 a1 b2 c3 e5 f6 g7 h8 a7 b6 c5 e3 f2 g1"
    ),
  ],
};
export const OLD_ELEPHANT: Figure = {
  id: "history-old-bishop",
  variant: "chess",
  fen: cpos("w", `${KINGS.white} Bd4 Pe5`, KINGS.black),
  marks: [ring("d4"), ring("e5", "blue"), dots("b2 b6 f2 f6")],
};
export const NEW_BISHOP: Figure = {
  id: "history-new-bishop",
  variant: "chess",
  fen: cpos("w", `${KINGS.white} Bd4`, KINGS.black),
  marks: [ring("d4"), dots("a1 b2 c3 e5 f6 g7 h8 a7 b6 c5 e3 f2 g1")],
};

/** The four, in the order the page shows them (old queen, new queen, …). */
export const THEN_AND_NOW: Figure[] = [
  OLD_COUNSELLOR,
  NEW_QUEEN,
  OLD_ELEPHANT,
  NEW_BISHOP,
];

/**
 * The game of the poem Scachs d'amor (Valencia, c. 1475): Castellví
 * (White) – Vinyoles (Black), the oldest known game with the new queen and
 * bishop. Moves as in en.wikipedia 「Scachs d'amor」 and Bill Wall's
 * 「Scachs d'amor」; SAN is chess.js's (test).
 */
export const LOVE_GAME = {
  uci: "e2e4 d7d5 e4d5 d8d5 b1c3 d5d8 f1c4 g8f6 g1f3 c8g4 h2h3 g4f3 d1f3 e7e6 f3b7 b8d7 c3b5 a8c8 b5a7 d7b6 a7c8 b6c8 d2d4 c8d6 c4b5 d6b5 b7b5 f6d7 d4d5 e6d5 c1e3 f8d6 a1d1 d8f6 d1d5 f6g6 e3f4 d6f4 b5d7 e8f8 d7d8",
  san: [
    "e4",
    "d5",
    "exd5",
    "Qxd5",
    "Nc3",
    "Qd8",
    "Bc4",
    "Nf6",
    "Nf3",
    "Bg4",
    "h3",
    "Bxf3",
    "Qxf3",
    "e6",
    "Qxb7",
    "Nbd7",
    "Nb5",
    "Rc8",
    "Nxa7",
    "Nb6",
    "Nxc8",
    "Nxc8",
    "d4",
    "Nd6",
    "Bb5+",
    "Nxb5",
    "Qxb5+",
    "Nd7",
    "d5",
    "exd5",
    "Be3",
    "Bd6",
    "Rd1",
    "Qf6",
    "Rxd5",
    "Qg6",
    "Bf4",
    "Bxf4",
    "Qxd7+",
    "Kf8",
    "Qd8#",
  ],
};
export const loveGameMoves = () => LOVE_GAME.uci.split(" ").map(cmv);

/** Its last move as a puzzle: after 20...Kf8, the new queen mates (only move). */
export const LOVE_PUZZLE: Puzzle & { san: string; figure: string } = {
  id: "history-love-mate",
  variant: "chess",
  fen: "5k1r/2pQ1ppp/6q1/3R4/5b2/7P/PPP2PP1/4K2R w K - 1 21",
  solution: [cmv("d7d8")],
  san: "Qd8#",
  figure: "history-love-mate",
};
export const LOVE_PUZZLE_FIGURE: Figure = {
  id: LOVE_PUZZLE.figure,
  variant: "chess",
  fen: LOVE_PUZZLE.fen,
  lastMove: cmv("e8f8"),
};

export const HISTORY_CHESS_FIGURES: Figure[] = [
  ...THEN_AND_NOW,
  LOVE_PUZZLE_FIGURE,
];

/**
 * Sources listed at the bottom of the page (titles in their own language;
 * which fact rests on which two is in the project's threads/57.md).
 */
export interface HistorySource {
  id: string;
  /** Author / publisher and title, as shown. */
  text: string;
  url: string;
}

export const HISTORY_CHESS_SOURCES: HistorySource[] = [
  {
    id: "murray",
    text: "H. J. R. Murray, A History of Chess (Oxford: Clarendon Press, 1913)",
    url: "https://archive.org/details/AHistoryOfChessHJRMurray",
  },
  {
    id: "wiki-history",
    text: "Wikipedia, “History of chess” (and the articles “Chaturanga”, “Shatranj”, “Checkmate”, “Rook (chess)”, “Bishop (chess)”, “Versus de scachis”, “Libro de los juegos”, “Castling”, “En passant”, “Wheat and chessboard problem”)",
    url: "https://en.wikipedia.org/wiki/History_of_chess",
  },
  {
    id: "nms-lewis",
    text: "National Museums Scotland, “The story of the Lewis chess pieces”",
    url: "https://www.nms.ac.uk/discover-catalogue/the-story-of-the-lewis-chess-pieces",
  },
  {
    id: "wiki-lewis",
    text: "Wikipedia, “Lewis chessmen”",
    url: "https://en.wikipedia.org/wiki/Lewis_chessmen",
  },
  {
    id: "bbc-lewis",
    text: "BBC News, “Lost Lewis Chessman piece bought for £5 sells for £735,000 at auction” (2 July 2019)",
    url: "https://www.bbc.co.uk/news/uk-scotland-highlands-islands-48824712",
  },
  {
    id: "chessbase-scachs",
    text: "Sergio Ernesto Negri, “Scachs d'amor: The poem that first portrayed the modern rules of chess”, ChessBase (2020)",
    url: "https://en.chessbase.com/post/scachs-damor-poem-part-1",
  },
  {
    id: "wiki-scachs",
    text: "Wikipedia, “Scachs d'amor”",
    url: "https://en.wikipedia.org/wiki/Scachs_d%27amor",
  },
  {
    id: "wall-scachs",
    text: "Bill Wall, “Scachs d'amor”",
    url: "http://billwall.phpwebhosting.com/articles/scachs_damore.htm",
  },
  {
    id: "chesscom-wcc",
    text: "Chess.com, “World Chess Championship”",
    url: "https://www.chess.com/terms/world-chess-championship",
  },
  {
    id: "wiki-1886",
    text: "Wikipedia, “World Chess Championship 1886” and “London 1851 chess tournament”",
    url: "https://en.wikipedia.org/wiki/World_Chess_Championship_1886",
  },
  {
    id: "fide-about",
    text: "FIDE, “About FIDE”",
    url: "https://www.fide.com/about-fide/",
  },
  {
    id: "wchof-menchik",
    text: "World Chess Hall of Fame, “Vera Menchik”",
    url: "https://worldchesshof.org/inductee/vera-menchik/",
  },
  {
    id: "wchof-xie",
    text: "World Chess Hall of Fame, “Xie Jun”",
    url: "https://worldchesshof.org/inductee/xie-jun/",
  },
  {
    id: "fide-ding",
    text: "FIDE, “Ding Liren makes history, becoming World Champion” (30 April 2023)",
    url: "https://www.fide.com/ding-liren-makes-history-becoming-world-champion/",
  },
  {
    id: "fide-gukesh",
    text: "FIDE, “FIDE World Championship Game 14: Gukesh D claims title” (12 December 2024)",
    url: "https://www.fide.com/fide-world-championship-game-14-gukesh-d-claims-title/",
  },
  {
    id: "bbc-gukesh",
    text: "BBC News, “The Indian teen who became the world's youngest chess champion” (13 December 2024)",
    url: "https://www.bbc.com/news/articles/c23vn7x4012o",
  },
  {
    id: "chm",
    text: "Computer History Museum, “Mastering the Game: A History of Computer Chess”",
    url: "https://www.computerhistory.org/chess/",
  },
  {
    id: "ibm",
    text: "IBM Heritage, “Deep Blue”",
    url: "https://www.ibm.com/history/deep-blue",
  },
  {
    id: "deepmind",
    text: "Google DeepMind, “AlphaZero: Shedding new light on chess, shogi, and Go” (2018)",
    url: "https://deepmind.google/blog/alphazero-shedding-new-light-on-chess-shogi-and-go/",
  },
  {
    id: "chesscom-engine",
    text: "Chess.com, “Chess Engine”",
    url: "https://www.chess.com/terms/chess-engine",
  },
  {
    id: "wiki-xiangqi",
    text: "Wikipedia, “Xiangqi” (History)",
    url: "https://en.wikipedia.org/wiki/Xiangqi",
  },
  {
    id: "wiki-computers",
    text: "Wikipedia, “Turochamp”, “Deep Blue versus Garry Kasparov”, “AlphaZero”, “Ding Liren”, “Gukesh Dommaraju”, “Vera Menchik”, “Xie Jun”, “FIDE”, “Deep Blue (chess computer)”",
    url: "https://en.wikipedia.org/wiki/Turochamp",
  },
];

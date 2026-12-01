/**
 * /players/world-chess-championship-2026 (project threads/72.md): data for the
 * 2026 FIDE World Chess Championship (Gukesh Dommaraju vs. Javokhir Sindarov,
 * Geneva, 24 Nov – 12 Dec 2026).
 *
 * Designed as an evergreen page: after the match finishes, update
 * `MATCH_STATUS` and `MATCH_GAMES` here, and update `statusBox`, `lead`,
 * `scoreboard.heading`, `scoreboard.intro`, `scoreboard.scheduleNote`, and
 * `quick` in `wcc-2026.content.ts` so the scoreboard and status banner reflect
 * the final result while keeping the player stories, format explainer, Game 6
 * replay and "Try it" puzzle intact.
 *
 * Words: wcc-2026.content.ts.
 * Tests (content/__tests__/wcc-2026.test.ts): Game 6 UCI/SAN checked against
 * our chess rules engine, puzzle positions match the exact plies of Game 6,
 * and every diagram is legal.
 */
import type { BoardMark } from "@/game/board-scene";
import { cmv, sq, sqs } from "../coords";
import type { Figure } from "../types";

export type GameResultMark = "1-0" | "0-1" | "1/2-1/2" | "pending";

export interface MatchGameRow {
  game: number;
  /** ISO date (YYYY-MM-DD) in Geneva local time. */
  date: string;
  /** Who played White in this game ("sindarov" in odd games, "gukesh" in even games). */
  white: "gukesh" | "sindarov";
  result: GameResultMark;
  /** Move count (full moves), if finished. */
  moves?: number;
}

/**
 * Snapshot as of 2026-12-01 (Rest Day after Game 6).
 * After the match ends, update `asOf`, `finished`, `score`, and `MATCH_GAMES`.
 */
export const MATCH_STATUS = {
  asOf: "2026-12-01",
  finished: false,
  playedGames: 6,
  totalClassicalGames: 14,
  targetScore: 7.5,
  score: {
    sindarov: 4,
    gukesh: 2,
  },
} as const;

/** All 14 scheduled classical games (colours drawn at opening ceremony: Sindarov White in odd games). */
export const MATCH_GAMES: MatchGameRow[] = [
  {
    game: 1,
    date: "2026-11-24",
    white: "sindarov",
    result: "1/2-1/2",
    moves: 38,
  },
  {
    game: 2,
    date: "2026-11-25",
    white: "gukesh",
    result: "1/2-1/2",
    moves: 20,
  },
  {
    game: 3,
    date: "2026-11-26",
    white: "sindarov",
    result: "1/2-1/2",
    moves: 60,
  },
  {
    game: 4,
    date: "2026-11-28",
    white: "gukesh",
    result: "1/2-1/2",
    moves: 34,
  },
  { game: 5, date: "2026-11-29", white: "sindarov", result: "1-0", moves: 47 },
  { game: 6, date: "2026-11-30", white: "gukesh", result: "0-1", moves: 25 },
  { game: 7, date: "2026-12-02", white: "sindarov", result: "pending" },
  { game: 8, date: "2026-12-03", white: "gukesh", result: "pending" },
  { game: 9, date: "2026-12-04", white: "sindarov", result: "pending" },
  { game: 10, date: "2026-12-06", white: "gukesh", result: "pending" },
  { game: 11, date: "2026-12-07", white: "sindarov", result: "pending" },
  { game: 12, date: "2026-12-08", white: "gukesh", result: "pending" },
  { game: 13, date: "2026-12-10", white: "sindarov", result: "pending" },
  { game: 14, date: "2026-12-11", white: "gukesh", result: "pending" },
];

/**
 * Game 6: Gukesh D (White) – Javokhir Sindarov (Black), 0–1 (30 November 2026,
 * Fondation Martin Bodmer, Cologny, Geneva).
 * Sicilian Defence, Hyperaccelerated Dragon (ECO B27), 25 moves (50 plies).
 * Checked against Lichess official FIDE broadcast PGN and Wikipedia.
 */
export const GAME6 = {
  uci: "e2e4 c7c5 g1f3 g7g6 d2d4 c5d4 d1d4 g8f6 e4e5 b8c6 d4a4 f6d5 c1d2 f8g7 b1c3 d5b6 a4f4 e8g8 e1c1 f7f6 e5f6 f8f6 f4g3 d7d5 d2e3 f6f3 g3f3 d5d4 c3e4 c8e6 e3f4 e6d5 a2a3 d8d7 e4c5 d7c8 c5e4 c6a5 f1d3 c8c6 f3e2 a5c4 d1e1 a8c8 e2g4 b6a4 e1e2 a4b2 d3c4 c6c4",
  san: [
    "e4",
    "c5",
    "Nf3",
    "g6",
    "d4",
    "cxd4",
    "Qxd4",
    "Nf6",
    "e5",
    "Nc6",
    "Qa4",
    "Nd5",
    "Bd2",
    "Bg7",
    "Nc3",
    "Nb6",
    "Qf4",
    "O-O",
    "O-O-O",
    "f6",
    "exf6",
    "Rxf6",
    "Qg3",
    "d5",
    "Be3",
    "Rxf3",
    "Qxf3",
    "d4",
    "Ne4",
    "Be6",
    "Bf4",
    "Bd5",
    "a3",
    "Qd7",
    "Nc5",
    "Qc8",
    "Ne4",
    "Na5",
    "Bd3",
    "Qc6",
    "Qe2",
    "Nac4",
    "Rde1",
    "Rc8",
    "Qg4",
    "Na4",
    "Re2",
    "Naxb2",
    "Bxc4",
    "Qxc4",
  ],
};

export const game6Moves = () => GAME6.uci.split(" ").map(cmv);

const arrow = (
  from: string,
  to: string,
  color: "orange" | "blue" | "red" | "green" = "orange"
): BoardMark => ({ kind: "arrow", from: sq(from), to: sq(to), color });

const ring = (
  at: string,
  color: "orange" | "blue" | "red" = "orange"
): BoardMark => ({ kind: "ring", at: sqs(at), color });

/**
 * Key moment of Game 6: after 13. Be3, Sindarov plays 13...Rxf3!, sacrificing
 * a rook (5 points) for a knight (3 points) to rip open the board for his
 * dark-squared bishop and center pawns.
 */
export const GAME6_SACRIFICE_FIGURE: Figure = {
  id: "wcc2026-g6-sacrifice",
  variant: "chess",
  fen: "r1bq2k1/pp2p1bp/1nn2rp1/3p4/8/2N1BNQ1/PPP2PPP/2KR1B1R b - - 1 13",
  marks: [arrow("f6", "f3", "red"), ring("g7", "blue"), ring("d5", "orange")],
  lastMove: cmv("d2e3"),
};

/**
 * "Try it" puzzle from Game 6 (before move 23...Na4):
 * White has just blundered with 23. Qg4??. Black to move brings the second
 * knight into the attack against White's king: 23...Na4! (followed by 24. Re2
 * Naxb2!). Checked with Stockfish (threads/72-files/engine.md).
 */
export const GAME6_PUZZLE_FEN =
  "2r3k1/pp2p1bp/1nq3p1/3b4/2npNBQ1/P2B4/1PP2PPP/2K1R2R b - - 12 23";

export const GAME6_PUZZLE_FIGURE: Figure = {
  id: "wcc2026-g6-try",
  variant: "chess",
  fen: GAME6_PUZZLE_FEN,
  lastMove: cmv("e2g4"),
  orientation: "b",
};

export const GAME6_PUZZLE = {
  id: "wcc2026-g6-try",
  figure: GAME6_PUZZLE_FIGURE.id,
  fen: GAME6_PUZZLE_FEN,
  /** 23...Na4 24. Re2 Naxb2 */
  solution: [cmv("b6a4"), cmv("e1e2"), cmv("a4b2")],
  answer: "23...Na4! 24. Re2 Naxb2!",
  /** 0-based ply index in GAME6 before Black's 23rd move. */
  ply: 45,
};

/** Every diagram this page exports to public/images/content/. */
export const WCC2026_FIGURES: Figure[] = [
  GAME6_SACRIFICE_FIGURE,
  GAME6_PUZZLE_FIGURE,
];

export interface SourceItem {
  id: string;
  text: string;
  url: string;
}

/** Public sources checked for match rules, schedule, bios and Game 6 PGN. */
export const WCC2026_SOURCES: SourceItem[] = [
  {
    id: "fide-format",
    text: "FIDE, “Salesforce FIDE World Championship Match 2026: Schedule, format, and prize fund confirmed” (2026)",
    url: "https://www.fide.com/salesforce-fide-world-championship-match-2026-schedule-format-and-prize-fund-confirmed/",
  },
  {
    id: "fide-geneva",
    text: "FIDE, “Geneva to host FIDE World Championship Match 2026” (28 July 2026)",
    url: "https://www.fide.com/geneva-to-host-fide-world-championship-match-2026/",
  },
  {
    id: "fide-g5",
    text: "FIDE, “Salesforce FIDE World Championship Match 2026, Game 5: Sindarov strikes first as Gukesh blunders” (29 November 2026)",
    url: "https://www.fide.com/salesforce-fide-world-championship-match-2026-game-5-sindarov-strikes-first-as-gukesh-blunders/",
  },
  {
    id: "fide-g6",
    text: "FIDE, “Salesforce FIDE World Championship Match 2026, Game 6: Sindarov strikes again with a spectacular victory” (30 November 2026)",
    url: "https://www.fide.com/salesforce-fide-world-championship-match-2026-game-6-sindarov-strikes-again-with-a-spectacular-victory/",
  },
  {
    id: "chesscom-g6",
    text: "Chess.com, “Sindarov Wins Brilliancy With Rook Sacrifice, Takes 2-Point Lead” (30 November 2026)",
    url: "https://www.chess.com/news/view/2026-fide-world-chess-championship-game-6",
  },
  {
    id: "chessbase-g6",
    text: "ChessBase, “World Championship Game 6: Echoes of Kasparov as Sindarov wins brilliantly” (30 November 2026)",
    url: "https://en.chessbase.com/post/world-championship-2026-6",
  },
  {
    id: "wiki-wcc",
    text: "Wikipedia, “World Chess Championship 2026” (accessed 1 December 2026)",
    url: "https://en.wikipedia.org/wiki/World_Chess_Championship_2026",
  },
  {
    id: "fide-gukesh",
    text: "FIDE Rating Profile: Gukesh D (ID 46616543)",
    url: "https://ratings.fide.com/profile/46616543",
  },
  {
    id: "fide-sindarov",
    text: "FIDE Rating Profile: Javokhir Sindarov (ID 14205483)",
    url: "https://ratings.fide.com/profile/14205483",
  },
  {
    id: "chesscom-gukesh",
    text: "Chess.com Player Profile: Gukesh Dommaraju",
    url: "https://www.chess.com/players/gukesh-dommaraju",
  },
  {
    id: "chesscom-sindarov",
    text: "Chess.com Player Profile: Javokhir Sindarov",
    url: "https://www.chess.com/players/javokhir-sindarov",
  },
  {
    id: "wiki-gukesh",
    text: "Wikipedia, “Gukesh Dommaraju” (accessed 1 December 2026)",
    url: "https://en.wikipedia.org/wiki/Gukesh_Dommaraju",
  },
  {
    id: "wiki-sindarov",
    text: "Wikipedia, “Javokhir Sindarov” (accessed 1 December 2026)",
    url: "https://en.wikipedia.org/wiki/Javokhir_Sindarov",
  },
];

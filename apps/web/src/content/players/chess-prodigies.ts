/**
 * /players/chess-prodigies 国际象棋神童与最年轻特级大师 (project threads/73.md):
 * data behind the page — youngest GM record progression, six prodigy childhood
 * story cards, Magnus Carlsen (age 13) vs. Sipke Ernst (Corus C, 2004) full
 * replay, two Stockfish-verified forced-mate 「试一试」 puzzles (Carlsen at 13
 * and Judit Polgár at 10), static diagram figures, and verified sources.
 * Words: chess-prodigies.content.ts. Tests: __tests__/chess-prodigies.test.ts.
 */
import type { ChessPieceType } from "@papergenerals/game";
import type { BoardMark } from "@/game/board-scene";
import { cmv, sqs } from "../coords";
import type { Figure, Puzzle } from "../types";

/** Milestones in the evolution of the youngest FIDE Grandmaster record. */
export const GM_RECORD_IDS = [
  "bronstein",
  "fischer",
  "polgar",
  "bu",
  "karjakin",
  "mishra",
] as const;
export type GmRecordId = (typeof GM_RECORD_IDS)[number];

/** Six famous chess prodigies featured in the childhood stories section. */
export interface ProdigyCard {
  id: "gukesh" | "sindarov" | "carlsen" | "fischer" | "polgar" | "capablanca";
  piece: ChessPieceType;
  tone: "yellow" | "blue" | "green" | "red";
}

export const PRODIGY_CARDS: ProdigyCard[] = [
  { id: "gukesh", piece: "K", tone: "yellow" },
  { id: "sindarov", piece: "N", tone: "blue" },
  { id: "carlsen", piece: "Q", tone: "green" },
  { id: "fischer", piece: "B", tone: "red" },
  { id: "polgar", piece: "R", tone: "yellow" },
  { id: "capablanca", piece: "P", tone: "blue" },
];

/**
 * Magnus Carlsen (age 13) vs. Sipke Ernst, Corus C (Wijk aan Zee, 24 Jan 2004).
 * 29 moves, White wins by checkmate (29.Qd7#). Moves match Chess.com Master
 * Game DB (view/1223291) and Wikipedia (Chess career of Magnus Carlsen);
 * attacking moves 17...c5 through 29.Qd7# checked with Stockfish (threads/73-files/engine.md).
 */
export const CARLSEN_ERNST_GAME = {
  uci: "e2e4 c7c6 d2d4 d7d5 b1c3 d5e4 c3e4 c8f5 e4g3 f5g6 h2h4 h7h6 g1f3 b8d7 h4h5 g6h7 f1d3 h7d3 d1d3 e7e6 c1f4 g8f6 e1c1 f8e7 g3e4 d8a5 c1b1 e8g8 e4f6 d7f6 f3e5 a8d8 d3e2 c6c5 e5g6 f7g6 e2e6 g8h8 h5g6 f6g8 f4h6 g7h6 h1h6 g8h6 e6e7 h6f7 g6f7 h8g7 d1d3 d8d6 d3g3 d6g6 e7e5 g7f7 e5f5 g6f6 f5d7",
  san: [
    "e4",
    "c6",
    "d4",
    "d5",
    "Nc3",
    "dxe4",
    "Nxe4",
    "Bf5",
    "Ng3",
    "Bg6",
    "h4",
    "h6",
    "Nf3",
    "Nd7",
    "h5",
    "Bh7",
    "Bd3",
    "Bxd3",
    "Qxd3",
    "e6",
    "Bf4",
    "Ngf6",
    "O-O-O",
    "Be7",
    "Ne4",
    "Qa5",
    "Kb1",
    "O-O",
    "Nxf6+",
    "Nxf6",
    "Ne5",
    "Rad8",
    "Qe2",
    "c5",
    "Ng6",
    "fxg6",
    "Qxe6+",
    "Kh8",
    "hxg6",
    "Ng8",
    "Bxh6",
    "gxh6",
    "Rxh6+",
    "Nxh6",
    "Qxe7",
    "Nf7",
    "gxf7",
    "Kg7",
    "Rd3",
    "Rd6",
    "Rg3+",
    "Rg6",
    "Qe5+",
    "Kxf7",
    "Qf5+",
    "Rf6",
    "Qd7#",
  ],
};

export const carlsenErnstMoves = () =>
  CARLSEN_ERNST_GAME.uci.split(" ").map((s) => cmv(s));

const arrow = (from: string, to: string): BoardMark => ({
  kind: "arrow",
  from: sqs(from)[0]!,
  to: sqs(to)[0]!,
  color: "red",
});
const ring = (at: string): BoardMark => ({
  kind: "ring",
  at: sqs(at),
  color: "orange",
});

/** Static diagram of Carlsen's 18.Ng6! knight sacrifice position (after 17...c5). */
export const CARLSEN_NG6_FIGURE: Figure = {
  id: "prodigies-carlsen-ng6",
  variant: "chess",
  fen: "3r1rk1/pp2bpp1/4pn1p/q1p1N2P/3P1B2/8/PPP1QPP1/1K1R3R w - - 0 18",
  marks: [ring("e5"), arrow("e5", "g6")],
};

export interface ProdigyPuzzle extends Puzzle {
  id: string;
  figure: string;
  san: string;
}

/**
 * Puzzle 1: Magnus Carlsen (age 13) vs. Sipke Ernst, Corus C 2004, before
 * 29.Qd7#. Unique mate in 1 (Stockfish multipv=3: M1 f5d7 vs +3.60 f5h7).
 */
export const CARLSEN_MATE_PUZZLE: ProdigyPuzzle = {
  id: "carlsen-mate",
  variant: "chess",
  figure: "prodigies-carlsen-mate",
  fen: "5r2/pp3k2/5r2/q1p2Q2/3P4/6R1/PPP2PP1/1K6 w - - 2 29",
  solution: [cmv("f5d7")],
  san: "29. Qd7#",
};

/**
 * Puzzle 2: Judit Polgár (age 10) vs. V. Metodiev, Albena 1986, after
 * 1.Rxh7 Rxh7 2.Qxg6+ Kh8 (from László Polgár's 5334 Problems & Wikipedia).
 * Unique forced mate in 2: 1.Qe8+ Kg7 2.Nf5# (Stockfish multipv=3: M2 vs +9.18).
 */
export const POLGAR_MATE_PUZZLE: ProdigyPuzzle = {
  id: "polgar-mate",
  variant: "chess",
  figure: "prodigies-polgar-mate",
  fen: "r1b4k/2qp3r/p5Q1/3pP3/2pN4/5P2/PPP3P1/2KR4 w - - 1 3",
  solution: [cmv("g6e8"), cmv("h8g7"), cmv("d4f5")],
  san: "1. Qe8+ Kg7 2. Nf5#",
};

export const PRODIGY_PUZZLES = [CARLSEN_MATE_PUZZLE, POLGAR_MATE_PUZZLE];

/** Every diagram this page exports to public/images/content/ (chess: one file). */
export const PRODIGY_FIGURES: Figure[] = [
  CARLSEN_NG6_FIGURE,
  {
    id: CARLSEN_MATE_PUZZLE.figure,
    variant: "chess",
    fen: CARLSEN_MATE_PUZZLE.fen,
  },
  {
    id: POLGAR_MATE_PUZZLE.figure,
    variant: "chess",
    fen: POLGAR_MATE_PUZZLE.fen,
  },
];

/** Verified sources (checked HTTP 200 on 2026-12-01). */
export const PRODIGY_SOURCES: { label: string; url: string }[] = [
  {
    label: "FIDE Handbook — Title Regulations (B.01)",
    url: "https://handbook.fide.com/chapter/B012024",
  },
  {
    label: "FIDE — World Championship Game 14: Gukesh D claims title (2024)",
    url: "https://www.fide.com/fide-world-championship-game-14-gukesh-d-claims-title/",
  },
  {
    label: "Chess.com — Who Are The Youngest Chess Grandmasters?",
    url: "https://www.chess.com/article/view/youngest-chess-grandmasters",
  },
  {
    label: "Chess.com — Magnus Carlsen vs. Sipke Ernst (Wijk aan Zee, 2004)",
    url: "https://www.chess.com/games/view/1223291",
  },
  {
    label: "World Chess Hall of Fame — Judit Polgár",
    url: "https://worldchesshof.org/inductee/judit-polgar/",
  },
  {
    label: "World Chess Hall of Fame — Robert (Bobby) James Fischer",
    url: "https://worldchesshof.org/inductee/robert-james-fischer/",
  },
  {
    label: "World Chess Hall of Fame — José Raúl Capablanca",
    url: "https://worldchesshof.org/inductee/jose-raul-capablanca/",
  },
  {
    label: "Wikipedia — Chess prodigy",
    url: "https://en.wikipedia.org/wiki/Chess_prodigy",
  },
  {
    label: "Wikipedia — Gukesh Dommaraju",
    url: "https://en.wikipedia.org/wiki/Gukesh_Dommaraju",
  },
  {
    label: "Wikipedia — Javokhir Sindarov",
    url: "https://en.wikipedia.org/wiki/Javokhir_Sindarov",
  },
  {
    label: "Wikipedia — Chess career of Magnus Carlsen",
    url: "https://en.wikipedia.org/wiki/Chess_career_of_Magnus_Carlsen",
  },
  {
    label: "Wikipedia — Judit Polgár",
    url: "https://en.wikipedia.org/wiki/Judit_Polg%C3%A1r",
  },
];

/**
 * /players/mikhail-tal 米哈伊尔·塔尔：「里加魔术师」与弃子攻杀艺术 (project
 * threads/93.md): data behind the page — career milestones (1936–1992), real
 * vs. tactical sacrifice table, Botvinnik–Tal 1960 Game 6 21...Nf4 diagram,
 * Tal vs. Smyslov (1959 Candidates, Bled, 26 moves) full replay, two
 * Stockfish-verified 「试一试」 puzzles (Tal–Benko 1959 30.Rh8+! M2 and
 * Tal–Smyslov 1959 19.Qxf7! queen sacrifice), two beginner pitfall cards,
 * static diagram figures, and verified HTTP-200 sources.
 * Words: mikhail-tal.content.ts. Tests: __tests__/mikhail-tal.test.ts.
 */
import type { ChessPieceType } from "@papergenerals/game";
import type { BoardMark } from "@/game/board-scene";
import { cmv, sqs } from "../coords";
import type { Figure, Puzzle } from "../types";

/** Career milestones shown in the biography table. */
export const TAL_MILESTONE_IDS = [
  "birth",
  "ussr57",
  "candidates59",
  "wcc60",
  "rematch61",
  "streak73",
  "blitz88",
] as const;
export type TalMilestoneId = (typeof TAL_MILESTONE_IDS)[number];

/** Rows comparing tactical (pseudo) sacrifices with real (intuitive) sacrifices. */
export const SACRIFICE_ROW_IDS = [
  "goal",
  "payoff",
  "calculation",
  "example",
  "beginners",
] as const;
export type SacrificeRowId = (typeof SACRIFICE_ROW_IDS)[number];

/** Two common pitfalls when beginners try to copy Tal's attacking style. */
export interface TalPitfallCard {
  id: "no-calc" | "no-dev";
  piece: ChessPieceType;
  tone: "red" | "blue";
}

export const TAL_PITFALL_CARDS: TalPitfallCard[] = [
  { id: "no-calc", piece: "N", tone: "red" },
  { id: "no-dev", piece: "R", tone: "blue" },
];

/**
 * Mikhail Tal vs. Vasily Smyslov, 1959 Candidates Tournament (Round 8, Bled,
 * Yugoslavia). 26 moves (51 plies), White wins (1–0). Moves verified against
 * PGN Mentor's Tal archive and Wikipedia (Mikhail Tal notable games); moves
 * 14.Qh4 through 22...Kxf7 checked with Stockfish (threads/93.md).
 */
export const TAL_SMYSLOV_GAME = {
  uci: "e2e4 c7c6 d2d3 d7d5 b1d2 e7e5 g1f3 b8d7 d3d4 d5e4 d2e4 e5d4 d1d4 g8f6 c1g5 f8e7 e1c1 e8g8 e4d6 d8a5 f1c4 b7b5 g5d2 a5a6 d6f5 e7d8 d4h4 b5c4 h4g5 f6h5 f5h6 g8h8 g5h5 a6a2 d2c3 d7f6 h5f7 a2a1 c1d2 f8f7 h6f7 h8g8 d1a1 g8f7 f3e5 f7e6 e5c6 f6e4 d2e3 d8b6 c3d4",
  san: [
    "e4",
    "c6",
    "d3",
    "d5",
    "Nd2",
    "e5",
    "Ngf3",
    "Nd7",
    "d4",
    "dxe4",
    "Nxe4",
    "exd4",
    "Qxd4",
    "Ngf6",
    "Bg5",
    "Be7",
    "O-O-O",
    "O-O",
    "Nd6",
    "Qa5",
    "Bc4",
    "b5",
    "Bd2",
    "Qa6",
    "Nf5",
    "Bd8",
    "Qh4",
    "bxc4",
    "Qg5",
    "Nh5",
    "Nh6+",
    "Kh8",
    "Qxh5",
    "Qxa2",
    "Bc3",
    "Nf6",
    "Qxf7",
    "Qa1+",
    "Kd2",
    "Rxf7",
    "Nxf7+",
    "Kg8",
    "Rxa1",
    "Kxf7",
    "Ne5+",
    "Ke6",
    "Nxc6",
    "Ne4+",
    "Ke3",
    "Bb6+",
    "Bd4",
  ],
};

export const talSmyslovMoves = () =>
  TAL_SMYSLOV_GAME.uci.split(" ").map((s) => cmv(s));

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

/**
 * Static diagram: Mikhail Botvinnik vs. Mikhail Tal, 1960 World Chess
 * Championship Game 6 (Moscow), right before Tal's famous intuitive knight
 * sacrifice 21...Nf4!?.
 */
export const BOTVINNIK_TAL_NF4_FIGURE: Figure = {
  id: "tal-botvinnik-nf4",
  variant: "chess",
  fen: "2r3k1/pp4bp/3p2p1/3Ppb1n/1qr5/2N1B1PP/PP2QPBK/R1R5 b - - 1 21",
  marks: [ring("h5"), arrow("h5", "f4")],
};

/**
 * Static diagram: Mikhail Tal vs. Vasily Smyslov, 1959 Candidates Tournament
 * (Bled), right before Tal's unique winning queen sacrifice 19.Qxf7!.
 */
export const TAL_SMYSLOV_QXF7_FIGURE: Figure = {
  id: "tal-smyslov-qxf7",
  variant: "chess",
  fen: "r1bb1r1k/p4ppp/2p2n1N/7Q/2p5/2B2N2/qPP2PPP/2KR3R w - - 2 19",
  marks: [ring("h5"), arrow("h5", "f7")],
};

export interface TalPuzzle extends Puzzle {
  id: string;
  figure: string;
  san: string;
  goal?: "mate" | "material";
}

/**
 * Puzzle 1: Mikhail Tal vs. Pal Benko, 1959 Candidates Tournament (Yugoslavia),
 * before 30.Rh8+! Bxh8 31.Nh7#. Unique forced mate in 2 (Stockfish multipv=3:
 * M2 h6h8 vs M4 e1e6 / M4 e1e5).
 */
export const TAL_BENKO_PUZZLE: TalPuzzle = {
  id: "tal-benko-rh8",
  variant: "chess",
  figure: "tal-benko-rh8",
  fen: "1r3k2/2n1p1b1/p2p2QR/2pq1pN1/bp6/7P/2P2PP1/4RBK1 w - - 0 30",
  solution: [cmv("h6h8"), cmv("g7h8"), cmv("g5h7")],
  san: "30. Rh8+! Bxh8 31. Nh7#",
};

/**
 * Puzzle 2: Mikhail Tal vs. Vasily Smyslov, 1959 Candidates Tournament (Bled),
 * before 19.Qxf7!. Unique winning queen sacrifice (Stockfish multipv=3: +5.69
 * h5f7 vs +0.25 h5e5 and 0.00 h6f7). Every move in the 4-move sequence is the
 * engine's #1 line for both sides.
 */
export const TAL_SMYSLOV_PUZZLE: TalPuzzle = {
  id: "tal-smyslov-puzzle",
  variant: "chess",
  figure: "tal-smyslov-puzzle",
  fen: "r1bb1r1k/p4ppp/2p2n1N/7Q/2p5/2B2N2/qPP2PPP/2KR3R w - - 2 19",
  solution: [
    cmv("h5f7"),
    cmv("a2a1"),
    cmv("c1d2"),
    cmv("f8f7"),
    cmv("h6f7"),
    cmv("h8g8"),
    cmv("d1a1"),
  ],
  san: "19. Qxf7! Qa1+ 20. Kd2 Rxf7 21. Nxf7+ Kg8 22. Rxa1",
  goal: "material",
};

export const TAL_PUZZLES: TalPuzzle[] = [TAL_BENKO_PUZZLE, TAL_SMYSLOV_PUZZLE];

/** Every diagram this page exports to public/images/content/ (chess: one file). */
export const MIKHAIL_TAL_FIGURES: Figure[] = [
  BOTVINNIK_TAL_NF4_FIGURE,
  TAL_SMYSLOV_QXF7_FIGURE,
  {
    id: TAL_BENKO_PUZZLE.figure,
    variant: "chess",
    fen: TAL_BENKO_PUZZLE.fen,
  },
  {
    id: TAL_SMYSLOV_PUZZLE.figure,
    variant: "chess",
    fen: TAL_SMYSLOV_PUZZLE.fen,
  },
];

/** Verified sources (checked HTTP 200 on 2026-12-07). */
export const TAL_SOURCES: { label: string; url: string }[] = [
  {
    label: "World Chess Hall of Fame — Mikhail Tal",
    url: "https://worldchesshof.org/inductee/mikhail-tal/",
  },
  {
    label: "Chess.com — Mikhail Tal",
    url: "https://www.chess.com/players/mikhail-tal",
  },
  {
    label: "Chess.com — Clash of Champions: Tal vs. Botvinnik (1960)",
    url: "https://www.chess.com/article/view/clash-of-champions-tal---botvinnik",
  },
  {
    label: "Wikipedia — Mikhail Tal",
    url: "https://en.wikipedia.org/wiki/Mikhail_Tal",
  },
  {
    label: "Wikipedia — World Chess Championship 1960",
    url: "https://en.wikipedia.org/wiki/World_Chess_Championship_1960",
  },
  {
    label: "Wikipedia — World Chess Championship 1961",
    url: "https://en.wikipedia.org/wiki/World_Chess_Championship_1961",
  },
  {
    label: "Wikipedia — Candidates Tournament 1959",
    url: "https://en.wikipedia.org/wiki/Candidates_Tournament_1959",
  },
  {
    label: "Wikiquote — Mikhail Tal",
    url: "https://en.wikiquote.org/wiki/Mikhail_Tal",
  },
  {
    label: "PGN Mentor — Mikhail Tal Games Collection",
    url: "https://www.pgnmentor.com/files.html",
  },
];

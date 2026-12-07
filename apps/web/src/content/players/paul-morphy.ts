/**
 * /players/paul-morphy 保罗·莫菲：现代国际象棋开局法则之父 (project threads/92.md):
 * data behind the page — career timeline milestones, three golden opening
 * principle cards + illustrative diagrams, Louis Paulsen vs. Paul Morphy
 * (First American Chess Congress Final, Game 6, 1857) full 28-move replay,
 * two Stockfish-verified 「试一试」 puzzles, static diagrams, and verified
 * sources.
 * Words: paul-morphy.content.ts. Tests: __tests__/paul-morphy.test.ts.
 */
import type { ChessPieceType } from "@papergenerals/game";
import type { BoardMark } from "@/game/board-scene";
import { cmv, sqs } from "../coords";
import type { Figure, Puzzle } from "../types";

/** Career timeline rows in the biography section. */
export const MORPHY_TIMELINE_IDS = [
  "birth",
  "lowenthal",
  "congress",
  "europe",
  "retire",
  "legacy",
] as const;
export type MorphyTimelineId = (typeof MORPHY_TIMELINE_IDS)[number];

/** The three golden opening principles Morphy demonstrated. */
export interface OpeningPrinciple {
  id: "develop" | "center" | "castle";
  piece: ChessPieceType;
  tone: "yellow" | "blue" | "green";
  figure: string;
}

export const OPENING_PRINCIPLES: OpeningPrinciple[] = [
  {
    id: "develop",
    piece: "N",
    tone: "yellow",
    figure: "morphy-rule-develop",
  },
  {
    id: "center",
    piece: "P",
    tone: "blue",
    figure: "morphy-rule-center",
  },
  {
    id: "castle",
    piece: "R",
    tone: "green",
    figure: "morphy-rule-castle",
  },
];

/**
 * Louis Paulsen vs. Paul Morphy, First American Chess Congress Final (Game 6),
 * New York, November 1857. 28 moves, Black wins (0-1) after 17...Qxf3!!.
 * Moves match Wikipedia (Paul Morphy) and PGN Mentor (Morphy.pgn) move for
 * move; key moves checked with Stockfish (threads/92.md).
 */
export const PAULSEN_MORPHY_GAME = {
  uci: "e2e4 e7e5 g1f3 b8c6 b1c3 g8f6 f1b5 f8c5 e1g1 e8g8 f3e5 f8e8 e5c6 d7c6 b5c4 b7b5 c4e2 f6e4 c3e4 e8e4 e2f3 e4e6 c2c3 d8d3 b2b4 c5b6 a2a4 b5a4 d1a4 c8d7 a1a2 a8e8 a4a6 d3f3 g2f3 e6g6 g1h1 d7h3 f1d1 h3g2 h1g1 g2f3 g1f1 f3g2 f1g1 g2h3 g1h1 b6f2 a6f1 h3f1 d1f1 e8e2 a2a1 g6h6 d2d4 f2e3",
  san: [
    "e4",
    "e5",
    "Nf3",
    "Nc6",
    "Nc3",
    "Nf6",
    "Bb5",
    "Bc5",
    "O-O",
    "O-O",
    "Nxe5",
    "Re8",
    "Nxc6",
    "dxc6",
    "Bc4",
    "b5",
    "Be2",
    "Nxe4",
    "Nxe4",
    "Rxe4",
    "Bf3",
    "Re6",
    "c3",
    "Qd3",
    "b4",
    "Bb6",
    "a4",
    "bxa4",
    "Qxa4",
    "Bd7",
    "Ra2",
    "Rae8",
    "Qa6",
    "Qxf3",
    "gxf3",
    "Rg6+",
    "Kh1",
    "Bh3",
    "Rd1",
    "Bg2+",
    "Kg1",
    "Bxf3+",
    "Kf1",
    "Bg2+",
    "Kg1",
    "Bh3+",
    "Kh1",
    "Bxf2",
    "Qf1",
    "Bxf1",
    "Rxf1",
    "Re2",
    "Ra1",
    "Rh6",
    "d4",
    "Be3",
  ],
};

export const paulsenMorphyMoves = () =>
  PAULSEN_MORPHY_GAME.uci.split(" ").map((s) => cmv(s));

const arrow = (
  from: string,
  to: string,
  color: "red" | "blue" | "green" | "orange" = "red"
): BoardMark => ({
  kind: "arrow",
  from: sqs(from)[0]!,
  to: sqs(to)[0]!,
  color,
});
const ring = (
  at: string,
  color: "red" | "blue" | "green" | "orange" = "orange"
): BoardMark => ({
  kind: "ring",
  at: sqs(at),
  color,
});

/** Principle 1 diagram: Paulsen vs. Morphy after 16...Rae8 — all Black pieces active vs. White's asleep c1 bishop. */
export const RULE_DEVELOP_FIGURE: Figure = {
  id: "morphy-rule-develop",
  variant: "chess",
  fen: "4r1k1/p1pb1ppp/1bp1r3/8/QP6/2Pq1B2/R2P1PPP/2B2RK1 w - - 0 17",
  marks: [ring("c1 a2", "red"), ring("d3 e6 e8 b6 d7", "blue")],
};

/** Principle 2 diagram: legal Italian Game after 4...Nf6, controlling the four center squares and preparing 5.d4. */
export const RULE_CENTER_FIGURE: Figure = {
  id: "morphy-rule-center",
  variant: "chess",
  fen: "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/2P2N2/PP1P1PPP/RNBQK2R w KQkq - 1 5",
  marks: [
    ring("d4 e4 d5 e5", "orange"),
    arrow("c3", "d4", "blue"),
    arrow("f3", "d4", "blue"),
    arrow("c4", "d5", "blue"),
  ],
};

/** Principle 3 diagram: legal Scotch Gambit (1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.d4 exd4 5.O-O Nxe4 6.Re1) with an open e-file aiming straight at the uncastled black king. */
export const RULE_CASTLE_FIGURE: Figure = {
  id: "morphy-rule-castle",
  variant: "chess",
  fen: "r1bqkb1r/pppp1ppp/2n5/8/2Bpn3/5N2/PPP2PPP/RNBQR1K1 b kq - 1 6",
  marks: [ring("g1", "green"), ring("e8", "red"), arrow("e1", "e8", "red")],
};

/** Static diagram of Morphy's 17...Qxf3!! queen sacrifice (after 17.Qa6). */
export const PAULSEN_QXF3_FIGURE: Figure = {
  id: "morphy-paulsen-qxf3",
  variant: "chess",
  fen: "4r1k1/p1pb1ppp/Qbp1r3/8/1P6/2Pq1B2/R2P1PPP/2B2RK1 b - - 0 17",
  marks: [ring("d3", "orange"), arrow("d3", "f3", "red")],
};

export interface MorphyPuzzle extends Puzzle {
  id: string;
  figure: string;
  san: string;
  goal?: "mate" | "material" | "move";
}

/**
 * Puzzle 1: Louis Paulsen vs. Paul Morphy (New York, 1857), before 17...Qxf3!!.
 * Black sacrifices the queen to tear open the white kingside while White's c1
 * bishop is still asleep at home. Verified with Stockfish multipv=3.
 */
export const PAULSEN_SAC_PUZZLE: MorphyPuzzle = {
  id: "paulsen-qxf3",
  variant: "chess",
  figure: "morphy-puzzle-qxf3",
  fen: "4r1k1/p1pb1ppp/Qbp1r3/8/1P6/2Pq1B2/R2P1PPP/2B2RK1 b - - 0 17",
  solution: [cmv("d3f3")],
  san: "17... Qxf3!!",
  goal: "move",
};

/**
 * Puzzle 2: Paul Morphy vs. Henri Baucher (Paris blindfold simultaneous
 * exhibition, 1858), after 24...Bd6. White sacrifices the rook on h6 to force
 * a king hunt ending in checkmate. Verified with Stockfish multipv=3.
 */
export const BAUCHER_SAC_PUZZLE: MorphyPuzzle = {
  id: "baucher-rxh6",
  variant: "chess",
  figure: "morphy-puzzle-rxh6",
  fen: "r1q3r1/1ppQ2pk/3bNp1p/p3pP2/P3P3/2N4R/1PP3PP/3R2K1 w - - 0 25",
  solution: [cmv("h3h6"), cmv("h7h6"), cmv("d1d3")],
  san: "25. Rxh6+! Kxh6 26. Rd3",
  goal: "move",
};

export const MORPHY_PUZZLES = [PAULSEN_SAC_PUZZLE, BAUCHER_SAC_PUZZLE];

/** Every diagram this page exports to public/images/content/. */
export const MORPHY_FIGURES: Figure[] = [
  RULE_DEVELOP_FIGURE,
  RULE_CENTER_FIGURE,
  RULE_CASTLE_FIGURE,
  PAULSEN_QXF3_FIGURE,
  {
    id: PAULSEN_SAC_PUZZLE.figure,
    variant: "chess",
    fen: PAULSEN_SAC_PUZZLE.fen,
  },
  {
    id: BAUCHER_SAC_PUZZLE.figure,
    variant: "chess",
    fen: BAUCHER_SAC_PUZZLE.fen,
  },
];

/** Verified authoritative sources (checked HTTP 200 on 2026-12-07). */
export const MORPHY_SOURCES: { label: string; url: string }[] = [
  {
    label: "Wikipedia — Paul Morphy",
    url: "https://en.wikipedia.org/wiki/Paul_Morphy",
  },
  {
    label: "Wikipedia — First American Chess Congress",
    url: "https://en.wikipedia.org/wiki/First_American_Chess_Congress",
  },
  {
    label: "World Chess Hall of Fame — Paul Charles Morphy",
    url: "https://worldchesshof.org/inductee/paul-morphy/",
  },
  {
    label: "Chess.com — Paul Morphy (Top Chess Players)",
    url: "https://www.chess.com/players/paul-morphy",
  },
  {
    label: "PGN Mentor — Paul Morphy Games Archive (Morphy.zip)",
    url: "https://www.pgnmentor.com/players/Morphy.zip",
  },
  {
    label: "Edward Winter — Morphy v the Duke and Count (Chess Notes)",
    url: "https://www.chesshistory.com/winter/extra/morphy.html",
  },
  {
    label: "Wikipedia — Louis Paulsen",
    url: "https://en.wikipedia.org/wiki/Louis_Paulsen",
  },
  {
    label: "Wikipedia — Opera Game",
    url: "https://en.wikipedia.org/wiki/Opera_Game",
  },
];

/**
 * /players/judit-polgar 朱迪特·波尔加与传奇女子国际象棋手 (project threads/91.md):
 * data behind the page — six legendary Women's World Champions (Menchik to Ju
 * Wenjun), three lesson cards for young players, Judit Polgár vs. Garry
 * Kasparov (Russia vs. Rest of the World, Moscow 2002) full 42-move replay,
 * two Stockfish-verified forced-mate 「试一试」 puzzles from Polgár's real
 * tournament games (Oviedo 1992 M1 & Thessaloniki Olympiad 1988 M2), static
 * diagram figures, and verified sources.
 * Words: judit-polgar.content.ts. Tests: __tests__/judit-polgar.test.ts.
 */
import type { ChessPieceType } from "@papergenerals/game";
import type { BoardMark } from "@/game/board-scene";
import { cmv, sqs } from "../coords";
import type { Figure, Puzzle } from "../types";

/** Six legendary Women's World Champions featured in the overview table. */
export const CHAMPION_IDS = [
  "menchik",
  "gaprindashvili",
  "chiburdanidze",
  "xieJun",
  "houYifan",
  "juWenjun",
] as const;
export type ChampionId = (typeof CHAMPION_IDS)[number];

/** Three practical takeaways for young chess players. */
export interface LessonCard {
  id: "ceiling" | "tactics" | "joy";
  piece: ChessPieceType;
  tone: "yellow" | "blue" | "green";
}

export const LESSON_CARDS: LessonCard[] = [
  { id: "ceiling", piece: "Q", tone: "yellow" },
  { id: "tactics", piece: "N", tone: "blue" },
  { id: "joy", piece: "K", tone: "green" },
];

/**
 * Judit Polgár vs. Garry Kasparov, Russia vs. Rest of the World (Moscow,
 * September 2002, Round 5, rapid 25+10). 42 moves, White wins (1–0) — the first
 * time in history a female player defeated a reigning World No. 1 in
 * competitive play. Moves from PGN Mentor (PolgarJ.pgn) & Wikipedia; key
 * turning points verified with Stockfish.
 */
export const POLGAR_KASPAROV_GAME = {
  uci: "e2e4 e7e5 g1f3 b8c6 f1b5 g8f6 e1g1 f6e4 d2d4 e4d6 b5c6 d7c6 d4e5 d6f5 d1d8 e8d8 b1c3 h7h6 f1d1 d8e8 h2h3 f8e7 c3e2 f5h4 f3h4 e7h4 c1e3 c8f5 e2d4 f5h7 g2g4 h4e7 g1g2 h6h5 d4f5 e7f8 g2f3 h7g6 d1d2 h5g4 h3g4 h8h3 f3g2 h3h7 g2g3 f7f6 e3f4 g6f5 g4f5 f6e5 a1e1 f8d6 f4e5 e8d7 c2c4 c6c5 e5d6 c7d6 e1e6 a8h8 e6d6 d7c8 d2d5 h7h3 g3g2 h3h2 g2f3 h2h3 f3e4 b7b6 d6c6 c8b8 d5d7 h3h2 e4e3 h8f8 c6c7 f8f5 c7b7 b8c8 d7c7 c8d8 c7g7 d8c8",
  san: [
    "e4",
    "e5",
    "Nf3",
    "Nc6",
    "Bb5",
    "Nf6",
    "O-O",
    "Nxe4",
    "d4",
    "Nd6",
    "Bxc6",
    "dxc6",
    "dxe5",
    "Nf5",
    "Qxd8+",
    "Kxd8",
    "Nc3",
    "h6",
    "Rd1+",
    "Ke8",
    "h3",
    "Be7",
    "Ne2",
    "Nh4",
    "Nxh4",
    "Bxh4",
    "Be3",
    "Bf5",
    "Nd4",
    "Bh7",
    "g4",
    "Be7",
    "Kg2",
    "h5",
    "Nf5",
    "Bf8",
    "Kf3",
    "Bg6",
    "Rd2",
    "hxg4+",
    "hxg4",
    "Rh3+",
    "Kg2",
    "Rh7",
    "Kg3",
    "f6",
    "Bf4",
    "Bxf5",
    "gxf5",
    "fxe5",
    "Re1",
    "Bd6",
    "Bxe5",
    "Kd7",
    "c4",
    "c5",
    "Bxd6",
    "cxd6",
    "Re6",
    "Rah8",
    "Rexd6+",
    "Kc8",
    "R2d5",
    "Rh3+",
    "Kg2",
    "Rh2+",
    "Kf3",
    "R2h3+",
    "Ke4",
    "b6",
    "Rc6+",
    "Kb8",
    "Rd7",
    "Rh2",
    "Ke3",
    "Rf8",
    "Rcc7",
    "Rxf5",
    "Rb7+",
    "Kc8",
    "Rdc7+",
    "Kd8",
    "Rxg7",
    "Kc8",
  ],
};

export const polgarKasparovMoves = () =>
  POLGAR_KASPAROV_GAME.uci.split(" ").map((s) => cmv(s));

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

/** Static diagram of Polgár's 30.Re6! rook invasion (after 29...cxd6). */
export const POLGAR_KASPAROV_FIGURE: Figure = {
  id: "polgar-kasparov-re6",
  variant: "chess",
  fen: "r7/pp1k2pr/3p4/2p2P2/2P5/6K1/PP1R1P2/4R3 w - - 0 30",
  marks: [ring("e1"), arrow("e1", "e6")],
};

export interface PolgarPuzzle extends Puzzle {
  id: string;
  figure: string;
  san: string;
}

/**
 * Puzzle 1: M. Rentero Lechuga vs. Judit Polgár, Oviedo rapid (1992), before
 * 24...Qa3#. Unique mate in 1 using a pin on the b2 pawn (b2 is pinned to a1
 * by Black's f6 bishop).
 */
export const POLGAR_OVIEDO_PUZZLE: PolgarPuzzle = {
  id: "polgar-oviedo",
  variant: "chess",
  figure: "polgar-oviedo-mate",
  fen: "5rk1/p1p5/2Bp1bpp/5p2/4p2P/1q1bP1P1/1P1Q1P2/K1R4R b - - 1 24",
  solution: [cmv("b3a3")],
  san: "24... Qa3#",
};

/**
 * Puzzle 2: Judit Polgár (age 12) vs. Pavlina Chilingirova, 28th Chess
 * Olympiad (Thessaloniki, 1988), after 17.Qxf8+ Kxf8. Unique forced mate in 2:
 * 18.Bh6+ Kg8 19.Re8#.
 */
export const POLGAR_CHILINGIROVA_PUZZLE: PolgarPuzzle = {
  id: "polgar-chilingirova",
  variant: "chess",
  figure: "polgar-chilingirova-mate",
  fen: "r1b2k2/pp1p1p1p/2n3p1/5qB1/8/2P5/P4PPP/4RRK1 w - - 0 18",
  solution: [cmv("g5h6"), cmv("f8g8"), cmv("e1e8")],
  san: "18. Bh6+ Kg8 19. Re8#",
};

export const POLGAR_PUZZLES = [
  POLGAR_OVIEDO_PUZZLE,
  POLGAR_CHILINGIROVA_PUZZLE,
];

/** Every diagram this page exports to public/images/content/ (chess: one file). */
export const POLGAR_FIGURES: Figure[] = [
  POLGAR_KASPAROV_FIGURE,
  {
    id: POLGAR_OVIEDO_PUZZLE.figure,
    variant: "chess",
    fen: POLGAR_OVIEDO_PUZZLE.fen,
  },
  {
    id: POLGAR_CHILINGIROVA_PUZZLE.figure,
    variant: "chess",
    fen: POLGAR_CHILINGIROVA_PUZZLE.fen,
  },
];

/** Verified sources (checked HTTP 200 on 2026-12-07). */
export const POLGAR_SOURCES: { label: string; url: string }[] = [
  {
    label: "World Chess Hall of Fame — Judit Polgár",
    url: "https://worldchesshof.org/inductee/judit-polgar/",
  },
  {
    label: "World Chess Hall of Fame — Vera Menchik",
    url: "https://worldchesshof.org/inductee/vera-menchik/",
  },
  {
    label: "World Chess Hall of Fame — Nona Gaprindashvili",
    url: "https://worldchesshof.org/inductee/nona-gaprindashvili/",
  },
  {
    label: "World Chess Hall of Fame — Xie Jun",
    url: "https://worldchesshof.org/inductee/xie-jun/",
  },
  {
    label: "Wikipedia — Judit Polgár",
    url: "https://en.wikipedia.org/wiki/Judit_Polg%C3%A1r",
  },
  {
    label: "Wikipedia — Women's World Chess Championship",
    url: "https://en.wikipedia.org/wiki/Women%27s_World_Chess_Championship",
  },
  {
    label: "Wikipedia — Women's World Chess Championship 2025",
    url: "https://en.wikipedia.org/wiki/Women%27s_World_Chess_Championship_2025",
  },
  {
    label: "Wikipedia — Maia Chiburdanidze",
    url: "https://en.wikipedia.org/wiki/Maia_Chiburdanidze",
  },
  {
    label: "Wikipedia — Hou Yifan",
    url: "https://en.wikipedia.org/wiki/Hou_Yifan",
  },
  {
    label: "Wikipedia — Ju Wenjun",
    url: "https://en.wikipedia.org/wiki/Ju_Wenjun",
  },
  {
    label: "PGN Mentor — Master Game Archives (Judit Polgár)",
    url: "https://www.pgnmentor.com/files.html",
  },
];

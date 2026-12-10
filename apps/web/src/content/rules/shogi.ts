/**
 * Diagrams, engine-verified 「试一试」 puzzles, and authoritative sources for
 * /rules/shogi (and the starting position reused on /shogi-vs-chess).
 *
 * Shogi coordinates in packages/game:
 * - x ∈ [0..8] = file 9 → 1 (from Sente's left to right)
 * - y ∈ [0..8] = rank i → a (y = 0 is Sente's back rank 九, y = 8 is Gote's back rank 一)
 * - USI squares: "9a" → [0, 8], "1i" → [8, 0]
 */
import {
  fromUsiMove,
  fromUsiSquare,
  type Move,
  SHOGI_START_SFEN,
  type ShogiPieceType,
  type Square,
} from "@papergenerals/game";
import type { Figure, Puzzle } from "../types";

const ssq = (usi: string): Square => {
  const sq = fromUsiSquare(usi);
  if (!sq) throw new Error(`Bad shogi square: ${usi}`);
  return sq;
};

const ssqs = (list: string): Square[] =>
  list.split(/\s+/).filter(Boolean).map(ssq);

const smv = (usi: string): Move => {
  const move = fromUsiMove(usi);
  if (!move) throw new Error(`Bad shogi USI move: ${usi}`);
  return move;
};

/** The 8 base Shogi piece types in table order. */
export const SHOGI_BASE_PIECES: readonly ShogiPieceType[] = [
  "K",
  "R",
  "B",
  "G",
  "S",
  "N",
  "L",
  "P",
];

/**
 * Two interactive 1-move checkmate puzzles verified by ShogiGame tests:
 * 1. Atamakin (頭金 / 头金): drop Gold from hand directly in front of Gote's King.
 * 2. Dragon King promotion (龍王 / 龙王): slide Rook inside the promotion zone and promote.
 */
export const SHOGI_RULE_PUZZLES: readonly (Puzzle & {
  key: "atamakin" | "dragon";
})[] = [
  {
    key: "atamakin",
    id: "shogi-puzzle-atamakin",
    variant: "shogi",
    // Gote: K5a, L6a, L4a; Sente: P5c, K5i; Sente hand: G
    fen: "3lkl3/9/4P4/9/9/9/9/9/4K4 b G 1",
    solution: [smv("G*5b")],
  },
  {
    key: "dragon",
    id: "shogi-puzzle-dragon",
    variant: "shogi",
    // Gote: K6a, L7a, P7b; Sente: G4a, R5d, K5i; Hand: -
    fen: "2lk1G3/2p6/9/4R4/9/9/9/9/4K4 b - 1",
    solution: [smv("5d5a+")],
  },
];

export const SHOGI_RULE_FIGURES: Figure[] = [
  {
    id: "shogi-start",
    variant: "shogi",
    fen: SHOGI_START_SFEN,
  },
  {
    // Enemy camp (top 3 ranks: a, b, c): entering, moving inside, or leaving allows promotion.
    id: "shogi-promotion-zone",
    variant: "shogi",
    fen: "4k4/9/9/2S6/9/7R1/9/9/4K4 b - 1",
    marks: [
      { kind: "zone", from: ssq("9a"), to: ssq("1c"), color: "green" },
      { kind: "arrow", from: ssq("2f"), to: ssq("2c"), color: "orange" },
      { kind: "arrow", from: ssq("7d"), to: ssq("6c"), color: "blue" },
    ],
  },
  {
    // Nifu (二歩): Sente already has an unpromoted pawn on file 5 (5f), so no pawn may be dropped on file 5.
    id: "shogi-drop-nifu",
    variant: "shogi",
    fen: "4k4/9/9/9/9/4P4/9/9/4K4 b P 1",
    marks: [
      { kind: "ring", at: ssqs("5f"), color: "red" },
      { kind: "cross", at: ssqs("5e 5d 5c") },
      { kind: "dots", at: ssqs("3e 3d 7e 7d"), color: "blue" },
    ],
  },
  ...SHOGI_RULE_PUZZLES.map((p) => ({
    id: p.id,
    variant: p.variant,
    fen: p.fen,
  })),
];

/** Authoritative sources (verified HTTP 200). */
export const SHOGI_RULE_SOURCES = [
  {
    key: "jsaKnowledge" as const,
    url: "https://www.shogi.or.jp/knowledge/",
  },
  {
    key: "jsaFaq" as const,
    url: "https://www.shogi.or.jp/faq/",
  },
  {
    key: "wikiEn" as const,
    url: "https://en.wikipedia.org/wiki/Shogi",
  },
];

/** Authoritative sources for /shogi-vs-chess (verified HTTP 200). */
export const SHOGI_VS_SOURCES = [
  {
    key: "jsaHistory" as const,
    url: "https://www.shogi.or.jp/history/",
  },
  {
    key: "wikiShogi" as const,
    url: "https://en.wikipedia.org/wiki/Shogi",
  },
];

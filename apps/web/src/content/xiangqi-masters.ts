/**
 * /players/xiangqi-masters 中国象棋传奇大师 (project threads/74.md):
 * the data behind the page — the six masters + 2025 world champion roster,
 * Hu Ronghua's 2000 National Championship Fly-Elephant win against Tang
 * Zhuoguang (85 plies, cross-checked against xqbase gameid=76 and dpxq
 * view_m_7505, ending checked with Pikafish), and two unique-solution
 * 「试一试」 puzzles (also checked with winningMoves + Pikafish).
 * Words: xiangqi-masters.content.ts.
 */
import {
  applyMove,
  boardFromFen,
  notation,
  type PIECE_NAMES,
  wxfNotation,
} from "@papergenerals/game";
import { xmv, xpos } from "./coords";
import type { Figure, Puzzle } from "./types";

export const XIANGQI_START_FEN =
  "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w";

/** Master cards shown near the top; each uses a hand-drawn classic piece disc (no real-person portraits). */
export interface MasterCard {
  id: string;
  section: string;
  piece: keyof (typeof PIECE_NAMES)["r"];
  side: "r" | "b";
}

export const MASTER_CARDS: MasterCard[] = [
  { id: "yang", section: "yang-guanlin", piece: "K", side: "r" },
  { id: "hu", section: "hu-ronghua", piece: "B", side: "r" },
  { id: "lu", section: "lu-qin", piece: "R", side: "r" },
  { id: "xu", section: "xu-yinchuan", piece: "N", side: "b" },
  { id: "tang", section: "tang-dan", piece: "C", side: "r" },
  { id: "wang", section: "wang-linna", piece: "R", side: "b" },
  { id: "lai", section: "world-2025", piece: "P", side: "b" },
];

/**
 * 2000 年「环球药业杯」全国象棋个人赛（安徽蚌埠，第 3 轮）
 * 上海 胡荣华 先胜 深圳 汤卓光 — A35 飞相对右过宫炮（85 plies, 43 moves）.
 * Verified identical move-for-move on xqbase (gameid=76) and dpxq (view_m_7505).
 */
export const HU_RONGHUA_2000_ICCS =
  "g0e2 b7f7 g3g4 b9c7 b0a2 h9i7 h0g2 a9b9 a0b0 b9b5 b2c2 b5f5 i3i4 c6c5 b0b4 g9e7 f0e1 f9e8 a3a4 i9g9 b4e4 f5h5 h2h7 h5h7 g2f4 g6g5 g4g5 h7h4 f4h5 h4e4 e3e4 g9g5 h5i7 g5g7 i7h9 g7h7 h9f8 h7h8 i0f0 c7b5 f0f6 h8f8 f6e6 f7f3 e6h6 f3g3 h6h9 e8f9 h9h3 f8f3 a2b4 f3c3 b4d5 c3c2 h3g3 c5c4 d5f6 d9e8 g3b3 b5c3 e2c4 c2c1 c0e2 e8f7 e4e5 f9e8 e5e6 e7c5 f6h7 c3d1 b3d3 d1c3 h7i9 e8d9 i9g8 e9e8 d3d9 c9a7 d9d6 a7c9 d6c6 e8f8 c6c8 f7e8 g8i7";

export function huRonghuaMoves() {
  return HU_RONGHUA_2000_ICCS.split(" ").map(xmv);
}

/** Move labels for the interactive replay (Chinese notation for zh, WXF for en). */
export function huRonghuaLabels(locale: "zh" | "en" | "ja"): string[] {
  const moves = huRonghuaMoves();
  const labels: string[] = [];
  let board = boardFromFen(XIANGQI_START_FEN).board;
  for (const mv of moves) {
    labels.push(locale === "en" ? wxfNotation(board, mv) : notation(board, mv));
    board = applyMove(board, mv).board;
  }
  return labels;
}

/**
 * Two unique-solution 「试一试」 puzzles (verified with winningMoves + Pikafish):
 * 1. Double Cannon mate in 1 (重炮一步杀): 炮八平五 (C8.5 / b6e6).
 * 2. Slot Horse + Chariot mate in 2 (卧槽马配车两步杀):
 *    1. 马二进三 (H2+3 / h6g8) 1... 将5进1 (K5+1 / e9e8) 2. 车九进三 (R9+3 / a5a8).
 */
export const MASTER_PUZZLES: Puzzle[] = [
  {
    id: "xiangqi-masters-double-cannon",
    variant: "xiangqi",
    fen: xpos("w", "Kd0 Ce5 Cb6", "ke9 ad9 af9 rb2"),
    solution: [xmv("b6e6")],
  },
  {
    id: "xiangqi-masters-horse-chariot",
    variant: "xiangqi",
    fen: xpos("w", "Kd0 Ra5 Nh6", "ke9 ad9 af9 be7 pg6 rh1"),
    solution: [xmv("h6g8"), xmv("e9e8"), xmv("a5a8")],
    mateIn: 2,
  },
];

export const XIANGQI_MASTERS_FIGURES: Figure[] = MASTER_PUZZLES.map((p) => ({
  id: p.id,
  variant: "xiangqi",
  fen: p.fen,
}));

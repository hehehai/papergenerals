/**
 * Diagrams of the rules pages (/rules/xiangqi, /rules/chess) and the
 * comparison page: one per piece or rule. Every position is legal (tests);
 * the marks show where a piece may go (dots), where it may not (crosses)
 * and how it gets there (arrows).
 */
import type { BoardMark } from "@/game/board-scene";
import { cpos, pt, pts, sq, sqs, xpos } from "../coords";
import type { Figure } from "../types";

const XIANGQI_START =
  "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w";
const CHESS_START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

type Color = "orange" | "blue" | "red" | "green";

const xArrows = (
  from: string,
  tos: string,
  color: Color = "orange"
): BoardMark[] =>
  tos
    .split(/\s+/)
    .filter(Boolean)
    .map((to) => ({ kind: "arrow", from: pt(from), to: pt(to), color }));
const cArrows = (
  from: string,
  tos: string,
  color: Color = "orange"
): BoardMark[] =>
  tos
    .split(/\s+/)
    .filter(Boolean)
    .map((to) => ({ kind: "arrow", from: sq(from), to: sq(to), color }));

export const XIANGQI_RULE_FIGURES: Figure[] = [
  { id: "xiangqi-start", variant: "xiangqi", fen: XIANGQI_START },
  {
    // 帅 one step along the lines, 仕 one step along the diagonals, both in the palace.
    id: "xiangqi-palace",
    variant: "xiangqi",
    fen: xpos("w", "Kd0 Af2", "ke9"),
    marks: [
      { kind: "zone", from: pt("d0"), to: pt("f2"), color: "green" },
      { kind: "dots", at: pts("d1 e0"), color: "blue" },
      { kind: "dots", at: pts("e1"), color: "orange" },
    ],
  },
  {
    // 相 two steps diagonally (田), not across the river, not with its eye blocked.
    id: "xiangqi-elephant",
    variant: "xiangqi",
    fen: xpos("w", "Ke0 Be2 Nf3", "ke9"),
    marks: [
      { kind: "dots", at: pts("c0 g0 c4"), color: "orange" },
      { kind: "cross", at: pts("g4") },
      { kind: "ring", at: pts("f3"), color: "red" },
    ],
  },
  {
    // 马 one step straight then one diagonally (日); a piece on the first step blocks it.
    id: "xiangqi-horse",
    variant: "xiangqi",
    fen: xpos("w", "Ke0 Ne4", "ke9 pe5"),
    marks: [
      { kind: "dots", at: pts("g5 g3 c5 c3 f2 d2"), color: "orange" },
      { kind: "cross", at: pts("d6 f6") },
      {
        kind: "arrow",
        from: pt("e4"),
        to: pt("g5"),
        via: pt("f4"),
        color: "blue",
      },
      { kind: "ring", at: pts("e5"), color: "red" },
    ],
  },
  {
    // 车 any distance along a line.
    id: "xiangqi-rook",
    variant: "xiangqi",
    fen: xpos("w", "Ke0 Rb4", "kd9"),
    marks: xArrows("b4", "b9 b0 a4 i4"),
  },
  {
    // 炮 moves like the 车, captures by jumping over exactly one piece.
    id: "xiangqi-cannon",
    variant: "xiangqi",
    fen: xpos("w", "Ke0 Cb2 Nb6", "kd9 rb9"),
    marks: [
      { kind: "dots", at: pts("b3 b4 b5"), color: "orange" },
      { kind: "ring", at: pts("b6"), color: "blue" },
      { kind: "arrow", from: pt("b2"), to: pt("b9"), color: "red" },
    ],
  },
  {
    // 兵 forward one step; after the river also sideways.
    id: "xiangqi-soldier",
    variant: "xiangqi",
    fen: xpos("w", "Ke0 Pe3 Pc6", "ke9"),
    marks: [
      { kind: "dots", at: pts("e4"), color: "orange" },
      { kind: "dots", at: pts("c7 b6 d6"), color: "orange" },
    ],
  },
  {
    // 将帅不能照面: the horse between them must stay.
    id: "xiangqi-flying-general",
    variant: "xiangqi",
    fen: xpos("b", "Ke0", "ke9 ne5"),
    marks: [
      { kind: "ring", at: pts("e0 e9"), color: "red" },
      { kind: "ring", at: pts("e5"), color: "blue" },
    ],
  },
];

export const CHESS_RULE_FIGURES: Figure[] = [
  { id: "chess-start", variant: "chess", fen: CHESS_START },
  {
    id: "chess-rook",
    variant: "chess",
    fen: cpos("w", "Kh1 Rd4", "ka8"),
    marks: cArrows("d4", "d8 d1 a4 h4"),
  },
  {
    id: "chess-bishop",
    variant: "chess",
    fen: cpos("w", "Kh1 Bd4", "ka8"),
    marks: cArrows("d4", "a7 h8 a1 g1"),
  },
  {
    id: "chess-queen",
    variant: "chess",
    fen: cpos("w", "Kh1 Qd4", "ka8"),
    marks: cArrows("d4", "d8 d1 a4 h4 a7 h8 a1 g1"),
  },
  {
    id: "chess-king",
    variant: "chess",
    fen: cpos("w", "Ke4", "ke8"),
    marks: [
      { kind: "dots", at: sqs("d3 d4 d5 e3 e5 f3 f4 f5"), color: "orange" },
    ],
  },
  {
    // The knight jumps in an L and may jump over pieces.
    id: "chess-knight",
    variant: "chess",
    fen: cpos("w", "Kh1 Nd4 Pd5 Pe4", "ka8"),
    marks: [
      { kind: "dots", at: sqs("b3 b5 c2 c6 e2 e6 f3 f5"), color: "orange" },
      {
        kind: "arrow",
        from: sq("d4"),
        to: sq("e6"),
        via: sq("d6"),
        color: "blue",
      },
    ],
  },
  {
    // One step forward (two from the start), captures one step diagonally.
    id: "chess-pawn",
    variant: "chess",
    fen: cpos("w", "Kh1 Pe2 Pc4", "ka8 pb5 nd5"),
    marks: [
      { kind: "dots", at: sqs("e3 e4 c5"), color: "orange" },
      ...cArrows("c4", "b5 d5", "red"),
    ],
  },
  {
    // Castling king side: the king two squares, the rook jumps over it.
    id: "chess-castling",
    variant: "chess",
    fen: cpos("w", "Ke1 Rh1 Pf2 Pg2 Ph2", "ke8", "K"),
    marks: [
      { kind: "arrow", from: sq("e1"), to: sq("g1"), color: "orange" },
      { kind: "arrow", from: sq("h1"), to: sq("f1"), color: "blue" },
    ],
  },
  {
    // Black just played d7–d5: exd6 en passant takes the pawn on d5.
    id: "chess-en-passant",
    variant: "chess",
    fen: cpos("w", "Kh1 Pe5", "ka8 pd5", "-", "d6"),
    lastMove: { from: sq("d7"), to: sq("d5") },
    marks: [
      { kind: "arrow", from: sq("e5"), to: sq("d6"), color: "orange" },
      { kind: "cross", at: sqs("d5") },
    ],
  },
  {
    id: "chess-promotion",
    variant: "chess",
    fen: cpos("w", "Kh1 Pb7", "kf8"),
    marks: [
      { kind: "arrow", from: sq("b7"), to: sq("b8"), color: "orange" },
      { kind: "ring", at: sqs("b8"), color: "orange" },
    ],
  },
  {
    // Back-rank mate: the king is in check and has no square to go to.
    id: "chess-checkmate",
    variant: "chess",
    fen: cpos("b", "Kg1 Re8", "kg8 pf7 pg7 ph7"),
    lastMove: { from: sq("e1"), to: sq("e8") },
    marks: [
      { kind: "ring", at: sqs("e8"), color: "red" },
      { kind: "cross", at: sqs("f8 h8") },
    ],
  },
  {
    // Stalemate: Black is not in check and has no legal move — a draw.
    id: "chess-stalemate",
    variant: "chess",
    fen: cpos("b", "Kc7 Qb6", "ka8"),
    marks: [{ kind: "cross", at: sqs("a7 b7 b8") }],
  },
];

/** Positions of the comparison page (both games' starts). */
export const VS_FIGURES: Figure[] = [
  XIANGQI_RULE_FIGURES[0]!,
  CHESS_RULE_FIGURES[0]!,
];

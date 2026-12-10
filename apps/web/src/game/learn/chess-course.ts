/**
 * 国际象棋新手教程: the steps (positions, marks, right moves, scripted
 * answers). The words are in chess.content.ts (`learn-chess`), under
 * `steps.<id>`. Squares are algebraic (`e4`); the board's `[x, y]` has
 * a1 = [0, 0] and White at the bottom.
 */
import type {
  Board,
  Move,
  PromotionPieceType,
  Square,
} from "@papergenerals/game";
import type { Course, LessonStep } from "./types";

const FILES = "abcdefgh";

/** Algebraic square → [x, y] (`e4` → [4, 3]). */
export function sq(name: string): Square {
  const x = FILES.indexOf(name[0]!);
  const y = Number(name.slice(1)) - 1;
  if (x < 0 || !(y >= 0 && y <= 7) || name.length !== 2)
    throw new Error(`Bad square: ${name}`);
  return [x, y];
}

const sqs = (names: string) => names.split(/\s+/).filter(Boolean).map(sq);

/** UCI move → Move (`e2e4`, `b7b8q` promotes to a queen). */
export function mv(uci: string): Move {
  const m: Move = { from: sq(uci.slice(0, 2)), to: sq(uci.slice(2, 4)) };
  if (uci[4]) m.promotion = uci[4].toUpperCase() as PromotionPieceType;
  return m;
}

/**
 * A FEN from piece lists: `pos("w", "Ke1 Ra1", "ke8")` — White's pieces
 * (capitals) then Black's (lower case), each a letter and a square.
 * `castling` (default "-") and `ep` (default "-") are the FEN fields.
 */
export function pos(
  turn: "w" | "b",
  white: string,
  black: string,
  { castling = "-", ep = "-" }: { castling?: string; ep?: string } = {}
): string {
  const grid: string[][] = Array.from({ length: 8 }, () =>
    Array<string>(8).fill("")
  );
  const put = (list: string, upper: boolean) => {
    for (const item of list.split(/\s+/).filter(Boolean)) {
      const [x, y] = sq(item.slice(1));
      if (grid[y]![x]) throw new Error(`Two pieces on ${item.slice(1)}`);
      const letter = item[0]!;
      if ((letter === letter.toUpperCase()) !== upper)
        throw new Error(`Wrong case: ${item}`);
      grid[y]![x] = letter;
    }
  };
  put(white, true);
  put(black, false);
  const rows: string[] = [];
  for (let y = 7; y >= 0; y--) {
    let row = "";
    let empty = 0;
    for (let x = 0; x < 8; x++) {
      const c = grid[y]![x]!;
      if (!c) {
        empty++;
        continue;
      }
      if (empty) row += empty;
      empty = 0;
      row += c;
    }
    if (empty) row += empty;
    rows.push(row);
  }
  return `${rows.join("/")} ${turn} ${castling} ${ep} 0 1`;
}

const CHESS_START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** 应将: how the player got out of check (`outcomes.<key>` lines). */
function escapeOutcome(move: Move, board: Board): string {
  const piece = move.from ? board[move.from[1]]?.[move.from[0]] : null;
  if (board[move.to[1]]?.[move.to[0]]) return "capture";
  return piece?.type === "K" ? "move" : "block";
}

/** 升变: a queen, or another piece. */
const promotionOutcome = (move: Move): string =>
  move.promotion && move.promotion !== "Q" ? "other" : "queen";

const steps: LessonStep[] = [
  // ---------------------------------------------------------- 认识棋盘
  {
    id: "welcome",
    group: "board",
    kind: "explain",
    fen: CHESS_START,
    marks: [
      { kind: "ring", at: [sq("h1")], color: "orange" },
      { kind: "ring", at: [sq("a1")], color: "blue" },
      { kind: "dots", at: sqs("d4 e4 d5 e5"), color: "green" },
    ],
  },
  {
    id: "setup",
    group: "board",
    kind: "explain",
    fen: CHESS_START,
    marks: [
      { kind: "ring", at: [sq("d1")], color: "red" },
      { kind: "ring", at: [sq("d8")], color: "blue" },
      { kind: "ring", at: sqs("e1 e8"), color: "orange" },
    ],
    demo: [mv("e2e4"), mv("e7e5")],
  },
  // ---------------------------------------------------------- 认识棋子
  {
    id: "king",
    group: "pieces",
    kind: "practice",
    fen: pos("w", "Kc4", "ka8 pe5"),
    marks: [
      { kind: "glow", at: [sq("d5")] },
      { kind: "dots", at: sqs("b3 c3 d3 b4 b5 c5"), color: "green" },
      { kind: "cross", at: [sq("d4")] },
    ],
    stages: [
      { goal: { moves: [mv("c4d5")] }, reply: mv("a8b8") },
      {
        goal: { moves: [mv("d5e5")] },
        marks: [{ kind: "ring", at: [sq("e5")], color: "red" }],
      },
    ],
    mistakes: [
      { stage: 0, move: mv("c4c6"), reason: "king_step" },
      { stage: 0, move: mv("c4d4"), reason: "king_into_check" },
      { stage: 0, move: mv("c4b5"), reason: "not_task" },
      { stage: 1, move: mv("d5d4"), reason: "king_into_check" },
      { stage: 1, move: mv("d5f5"), reason: "king_step" },
    ],
  },
  {
    id: "rook",
    group: "pieces",
    kind: "practice",
    fen: pos("w", "Kg1 Ra1", "kh8 na6 be6"),
    marks: [
      { kind: "ring", at: [sq("a6")], color: "red" },
      { kind: "arrow", from: sq("a1"), to: sq("a6"), color: "green" },
    ],
    stages: [
      { goal: { moves: [mv("a1a6")] }, reply: mv("h8g7") },
      {
        goal: { moves: [mv("a6e6")] },
        marks: [{ kind: "ring", at: [sq("e6")], color: "red" }],
      },
    ],
    mistakes: [
      { stage: 0, move: mv("a1a8"), reason: "rook_blocked" },
      { stage: 0, move: mv("a1b2"), reason: "rook_line" },
      { stage: 1, move: mv("a6c8"), reason: "rook_line" },
    ],
  },
  {
    id: "bishop",
    group: "pieces",
    kind: "practice",
    fen: pos("w", "Kg1 Bf1 Pg2", "kh8 nf7"),
    marks: [
      { kind: "glow", at: [sq("c4")] },
      { kind: "arrow", from: sq("f1"), to: sq("c4"), color: "green" },
    ],
    stages: [
      { goal: { moves: [mv("f1c4")] }, reply: mv("h8g7") },
      {
        goal: { moves: [mv("c4f7")] },
        marks: [{ kind: "ring", at: [sq("f7")], color: "red" }],
      },
    ],
    mistakes: [
      { stage: 0, move: mv("f1f3"), reason: "bishop_diagonal" },
      { stage: 0, move: mv("f1h3"), reason: "bishop_blocked" },
      { stage: 0, move: mv("f1e2"), reason: "not_task" },
      { stage: 1, move: mv("c4c7"), reason: "bishop_diagonal" },
    ],
  },
  {
    id: "queen",
    group: "pieces",
    kind: "practice",
    fen: pos("w", "Kg1 Qd1", "kh8 nd7 bh3"),
    marks: [
      { kind: "ring", at: [sq("d7")], color: "red" },
      { kind: "arrow", from: sq("d1"), to: sq("d7"), color: "green" },
    ],
    stages: [
      { goal: { moves: [mv("d1d7")] }, reply: mv("h8g8") },
      {
        goal: { moves: [mv("d7h3")] },
        marks: [{ kind: "ring", at: [sq("h3")], color: "red" }],
      },
    ],
    mistakes: [
      { stage: 0, move: mv("d1e3"), reason: "queen_line" },
      { stage: 0, move: mv("d1d8"), reason: "queen_blocked" },
      { stage: 1, move: mv("d7f6"), reason: "queen_line" },
    ],
  },
  {
    id: "knight",
    group: "pieces",
    kind: "practice",
    fen: pos("w", "Kg1 Nb1 Pa2 Pb2 Pc2 Pd2", "kg8 re4"),
    marks: [
      { kind: "glow", at: [sq("c3")] },
      { kind: "arrow", from: sq("b1"), to: sq("c3"), via: sq("b3") },
    ],
    stages: [
      { goal: { moves: [mv("b1c3")] }, reply: mv("g8h8") },
      {
        goal: { moves: [mv("c3e4")] },
        marks: [{ kind: "ring", at: [sq("e4")], color: "red" }],
      },
    ],
    mistakes: [
      { stage: 0, move: mv("b1b3"), reason: "knight_shape" },
      { stage: 0, move: mv("b1a3"), reason: "not_task" },
      { stage: 1, move: mv("c3e3"), reason: "knight_shape" },
    ],
  },
  {
    id: "pawn",
    group: "pieces",
    kind: "practice",
    fen: pos("w", "Kg1 Pe2", "kg8 pe5 nd5"),
    marks: [
      { kind: "glow", at: [sq("e4")] },
      { kind: "dots", at: [sq("e3")], color: "green" },
    ],
    stages: [
      { goal: { moves: [mv("e2e4")] }, reply: mv("g8h8") },
      {
        goal: { moves: [mv("e4d5")] },
        marks: [
          { kind: "ring", at: [sq("d5")], color: "red" },
          { kind: "cross", at: [sq("e5")] },
        ],
      },
    ],
    mistakes: [
      { stage: 0, move: mv("e2e5"), reason: "pawn_step" },
      { stage: 0, move: mv("e2d3"), reason: "pawn_diagonal" },
      { stage: 0, move: mv("e2e3"), reason: "not_task" },
      { stage: 1, move: mv("e4e5"), reason: "pawn_blocked" },
      { stage: 1, move: mv("e4e3"), reason: "pawn_back" },
      { stage: 1, move: mv("e4f5"), reason: "pawn_diagonal" },
    ],
  },
  // ---------------------------------------------------------- 规则
  {
    id: "castling",
    group: "rules",
    kind: "practice",
    fen: pos("w", "Ke1 Bf1 Rh1 Pf2 Pg2 Ph2", "kg8 pf7 pg7 ph7", {
      castling: "K",
    }),
    marks: [{ kind: "cross", at: [sq("f1")] }],
    stages: [
      {
        goal: {
          moves: ["e2", "d3", "c4", "b5", "a6"].map((to) => mv(`f1${to}`)),
        },
        reply: mv("g8h8"),
      },
      {
        goal: { moves: [mv("e1g1")] },
        marks: [
          { kind: "glow", at: [sq("g1")] },
          { kind: "arrow", from: sq("e1"), to: sq("g1"), color: "green" },
          { kind: "arrow", from: sq("h1"), to: sq("f1"), color: "orange" },
        ],
      },
    ],
    mistakes: [
      { stage: 0, move: mv("e1g1"), reason: "castle_blocked" },
      { stage: 0, move: mv("e1e2"), reason: "wrong_piece" },
      { stage: 1, move: mv("e1f1"), reason: "not_task" },
      { stage: 1, move: mv("h1f1"), reason: "wrong_piece" },
    ],
  },
  {
    id: "castle-rules",
    group: "rules",
    kind: "practice",
    fen: pos("w", "Ke1 Ra1 Rh1 Pa2 Pb2 Pc2 Pg2 Ph2", "ke8 bc4", {
      castling: "KQ",
    }),
    marks: [
      { kind: "arrow", from: sq("c4"), to: sq("f1"), color: "red" },
      { kind: "cross", at: [sq("f1")] },
    ],
    stages: [{ goal: { moves: [mv("e1c1")] } }],
    mistakes: [
      { move: mv("e1g1"), reason: "castle_through_check" },
      { move: mv("e1f1"), reason: "king_into_check" },
      { move: mv("e1d1"), reason: "not_task" },
      { move: mv("a1d1"), reason: "wrong_piece" },
    ],
  },
  {
    id: "en-passant",
    group: "rules",
    kind: "practice",
    fen: pos("w", "Kg1 Pe4", "kg8 pd7"),
    marks: [{ kind: "glow", at: [sq("e5")] }],
    stages: [
      { goal: { moves: [mv("e4e5")] }, reply: mv("d7d5") },
      {
        goal: { moves: [mv("e5d6")] },
        marks: [
          { kind: "glow", at: [sq("d6")] },
          { kind: "ring", at: [sq("d5")], color: "red" },
          { kind: "arrow", from: sq("e5"), to: sq("d6"), color: "green" },
        ],
      },
    ],
    mistakes: [
      { stage: 0, move: mv("e4e6"), reason: "pawn_double" },
      { stage: 1, move: mv("e5e6"), reason: "not_task" },
      { stage: 1, move: mv("e5f6"), reason: "pawn_diagonal" },
    ],
  },
  {
    id: "promotion",
    group: "rules",
    kind: "practice",
    fen: pos("w", "Kg1 Pb7", "kh5"),
    marks: [
      { kind: "glow", at: [sq("b8")] },
      { kind: "zone", from: sq("a8"), to: sq("h8"), color: "orange" },
    ],
    stages: [{ goal: { moves: [mv("b7b8q")] } }],
    outcome: promotionOutcome,
    mistakes: [
      { move: mv("b7b6"), reason: "pawn_back" },
      { move: mv("b7a8"), reason: "pawn_diagonal" },
    ],
  },
  {
    id: "check",
    group: "rules",
    kind: "practice",
    fen: pos("w", "Kg1 Ra1", "ke7 pe5"),
    marks: [{ kind: "ring", at: [sq("e7")], color: "red" }],
    stages: [{ goal: { kind: "check" } }],
    mistakes: [
      { move: mv("a1b2"), reason: "rook_line" },
      { move: mv("a1a5"), reason: "not_check" },
      { move: mv("a1e1"), reason: "not_check" },
    ],
  },
  {
    id: "escape",
    group: "rules",
    kind: "practice",
    fen: pos("w", "Ke1 Ra5 Nc3", "kh8 re5"),
    marks: [
      { kind: "ring", at: [sq("e1")], color: "red" },
      { kind: "arrow", from: sq("e5"), to: sq("e1"), color: "red" },
    ],
    stages: [{ goal: { kind: "any" } }],
    outcome: escapeOutcome,
    mistakes: [
      { move: mv("a5a6"), reason: "in_check" },
      { move: mv("e1e2"), reason: "king_into_check" },
    ],
  },
  {
    id: "checkmate",
    group: "rules",
    kind: "quiz",
    fen: pos("b", "Kg1 Re8", "kg8 pf7 pg7 ph7"),
    marks: [
      { kind: "ring", at: [sq("g8")], color: "red" },
      { kind: "cross", at: sqs("f8 h8") },
      { kind: "arrow", from: sq("e8"), to: sq("g8"), color: "red" },
    ],
    answer: { choice: 1 },
  },
  {
    id: "stalemate",
    group: "rules",
    kind: "quiz",
    fen: pos("b", "Kg1 Qf7", "kh8"),
    marks: [
      { kind: "ring", at: [sq("h8")], color: "blue" },
      { kind: "cross", at: sqs("g8 g7 h7") },
    ],
    answer: { choice: 1 },
  },
  // ---------------------------------------------------------- 小练习
  {
    id: "drill-1",
    group: "drills",
    kind: "practice",
    fen: pos("w", "Kg1 Ra1 Pf2 Pg2 Ph2", "kg8 pf7 pg7 ph7"),
    stages: [{ goal: { kind: "mate" } }],
    mistakes: [{ move: mv("a1a7"), reason: "not_mate" }],
  },
  {
    id: "drill-2",
    group: "drills",
    kind: "practice",
    fen: pos("w", "Kg6 Qa7", "kh8"),
    stages: [{ goal: { kind: "mate" }, hint: mv("a7g7") }],
    mistakes: [
      { move: mv("a7f7"), reason: "stalemate" },
      { move: mv("a7e7"), reason: "not_mate" },
    ],
  },
  {
    id: "drill-3",
    group: "drills",
    kind: "practice",
    fen: pos("w", "Kb1 Ng5", "kh8 rg8 pg7 ph7"),
    stages: [{ goal: { kind: "mate" } }],
    mistakes: [{ move: mv("g5h7"), reason: "not_mate" }],
  },
  // ---------------------------------------------------------- 毕业实战
  {
    id: "graduation",
    group: "battle",
    kind: "battle",
    fen: pos("w", "Ke2 Qd1 Ra1", "ke5"),
    side: "r",
  },
];

export const CHESS_COURSE: Course = { variant: "chess", steps };

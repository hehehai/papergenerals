/**
 * 中国象棋新手教程: the steps (positions, marks, right moves, scripted
 * answers). The words are in xiangqi.content.ts (`learn-xiangqi`), under
 * `steps.<id>`. Squares are written in ICCS (files a–i from red's left,
 * ranks 0–9 from red's back rank): `e0` is the red general's start point.
 */
import type { Board, Move, Square } from "@papergenerals/game";
import type { Course, LessonStep } from "./types";

const FILES = "abcdefghi";

/** ICCS point → [x, y] (`e0` → [4, 0]). */
export function pt(name: string): Square {
  const x = FILES.indexOf(name[0]!);
  const y = Number(name.slice(1));
  if (x < 0 || !(y >= 0 && y <= 9)) throw new Error(`Bad point: ${name}`);
  return [x, y];
}

const pts = (names: string) => names.split(/\s+/).filter(Boolean).map(pt);

/** ICCS move → Move (`h2e2` = 炮二平五). */
export function mv(iccs: string): Move {
  return { from: pt(iccs.slice(0, 2)), to: pt(iccs.slice(2, 4)) };
}

/**
 * A FEN from piece lists: `pos("w", "Ke0 Ra0", "kd9")` — red pieces in
 * capitals, black in lower case, each a letter and an ICCS point.
 */
export function pos(turn: "w" | "b", ...lists: string[]): string {
  const grid: string[][] = Array.from({ length: 10 }, () =>
    Array<string>(9).fill("")
  );
  for (const item of lists.join(" ").split(/\s+/).filter(Boolean)) {
    const [x, y] = pt(item.slice(1));
    if (grid[y]![x]) throw new Error(`Two pieces on ${item.slice(1)}`);
    grid[y]![x] = item[0]!;
  }
  const rows: string[] = [];
  for (let y = 9; y >= 0; y--) {
    let row = "";
    let empty = 0;
    for (let x = 0; x < 9; x++) {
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
  return `${rows.join("/")} ${turn}`;
}

const XIANGQI_START =
  "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w";

const PALACE_R = { kind: "zone", from: pt("d0"), to: pt("f2") } as const;

/** 应将: how the player got out of check (`outcomes.<key>` lines). */
function escapeOutcome(move: Move, board: Board): string {
  const piece = move.from ? board[move.from[1]]?.[move.from[0]] : null;
  if (board[move.to[1]]?.[move.to[0]]) return "capture";
  return piece?.type === "K" ? "move" : "block";
}

const steps: LessonStep[] = [
  // ---------------------------------------------------------- 认识棋盘
  {
    id: "welcome",
    group: "board",
    kind: "explain",
    fen: XIANGQI_START,
    marks: [
      { kind: "ring", at: [pt("b2")], color: "orange" },
      { kind: "dots", at: pts("d4 e4 f4 d5 e5 f5"), color: "green" },
    ],
  },
  {
    id: "river",
    group: "board",
    kind: "explain",
    fen: XIANGQI_START,
    marks: [{ kind: "zone", from: pt("a4"), to: pt("i5"), color: "blue" }],
    demo: [mv("h2e2"), mv("h9g7")],
  },
  // ---------------------------------------------------------- 认识棋子
  {
    id: "general",
    group: "pieces",
    kind: "practice",
    fen: pos("w", "Ke0", "kd9"),
    marks: [PALACE_R, { kind: "glow", at: [pt("e1")] }],
    stages: [
      { goal: { moves: [mv("e0e1")] }, reply: mv("d9d8") },
      {
        goal: { moves: [mv("e1f1")] },
        marks: [PALACE_R, { kind: "glow", at: [pt("f1")] }],
      },
    ],
    mistakes: [
      { stage: 0, move: mv("e0f1"), reason: "general_step" },
      { stage: 0, move: mv("e0f0"), reason: "not_task" },
      { stage: 0, move: mv("e0d0"), reason: "flying_general" },
      { stage: 1, move: mv("e1e3"), reason: "general_palace" },
      { stage: 1, move: mv("e1d1"), reason: "flying_general" },
    ],
  },
  {
    id: "advisor",
    group: "pieces",
    kind: "practice",
    fen: pos("w", "Ke0 Ad0", "kf9"),
    marks: [PALACE_R, { kind: "glow", at: [pt("e1")] }],
    stages: [
      { goal: { moves: [mv("d0e1")] }, reply: mv("f9f8") },
      {
        goal: { moves: [mv("e1f2")] },
        marks: [PALACE_R, { kind: "glow", at: [pt("f2")] }],
      },
    ],
    mistakes: [
      { stage: 0, move: mv("d0d1"), reason: "advisor_step" },
      { stage: 1, move: mv("e1g3"), reason: "advisor_palace" },
      { stage: 1, move: mv("e1d2"), reason: "not_task" },
    ],
  },
  {
    id: "elephant",
    group: "pieces",
    kind: "practice",
    fen: pos("w", "Ke0 Bg0 Nh1", "kd9"),
    marks: [
      { kind: "glow", at: [pt("e2")] },
      { kind: "arrow", from: pt("g0"), to: pt("e2"), color: "green" },
      { kind: "cross", at: [pt("h1")] },
    ],
    stages: [
      { goal: { moves: [mv("g0e2")] }, reply: mv("d9d8") },
      {
        goal: { moves: [mv("e2c4")] },
        marks: [{ kind: "glow", at: [pt("c4")] }],
        reply: mv("d8d9"),
      },
      {
        goal: { moves: [mv("c4e2"), mv("c4a2")] },
        marks: [
          { kind: "zone", from: pt("a5"), to: pt("i5"), color: "red" },
          { kind: "glow", at: pts("e2 a2") },
        ],
      },
    ],
    mistakes: [
      { stage: 0, move: mv("g0i2"), reason: "elephant_eye" },
      { stage: 0, move: mv("g0f1"), reason: "elephant_shape" },
      { stage: 1, move: mv("e2d3"), reason: "elephant_shape" },
      { stage: 2, move: mv("c4e6"), reason: "elephant_river" },
      { stage: 2, move: mv("c4a6"), reason: "elephant_river" },
    ],
  },
  {
    id: "horse",
    group: "pieces",
    kind: "practice",
    fen: pos("w", "Ke0 Nc2 Pc3", "kd9 rf5"),
    marks: [
      { kind: "glow", at: [pt("e3")] },
      { kind: "arrow", from: pt("c2"), to: pt("e3"), via: pt("d2") },
      { kind: "cross", at: [pt("c3")] },
    ],
    stages: [
      { goal: { moves: [mv("c2e3")] }, reply: mv("d9d8") },
      {
        goal: { moves: [mv("e3f5")] },
        marks: [{ kind: "ring", at: [pt("f5")], color: "red" }],
      },
    ],
    mistakes: [
      { stage: 0, move: mv("c2d4"), reason: "horse_leg" },
      { stage: 0, move: mv("c2b4"), reason: "horse_leg" },
      { stage: 0, move: mv("c2c4"), reason: "horse_shape" },
      { stage: 0, move: mv("c2a1"), reason: "not_task" },
      { stage: 1, move: mv("e3e5"), reason: "horse_shape" },
    ],
  },
  {
    id: "chariot",
    group: "pieces",
    kind: "practice",
    fen: pos("w", "Ke0 Ra0", "kd9 na7 ch7"),
    marks: [
      { kind: "ring", at: [pt("a7")], color: "red" },
      { kind: "arrow", from: pt("a0"), to: pt("a7"), color: "green" },
    ],
    stages: [
      { goal: { moves: [mv("a0a7")] }, reply: mv("d9d8") },
      {
        goal: { moves: [mv("a7h7")] },
        marks: [{ kind: "ring", at: [pt("h7")], color: "red" }],
      },
    ],
    mistakes: [
      { stage: 0, move: mv("a0a9"), reason: "chariot_blocked" },
      { stage: 0, move: mv("a0b1"), reason: "chariot_line" },
      { stage: 1, move: mv("a7b8"), reason: "chariot_line" },
    ],
  },
  {
    id: "cannon",
    group: "pieces",
    kind: "practice",
    fen: pos("w", "Ke0 Cb2 Pb5", "kd9 nb7 rh4"),
    marks: [{ kind: "glow", at: [pt("b4")] }],
    stages: [
      { goal: { moves: [mv("b2b4")] }, reply: mv("d9d8") },
      {
        goal: { moves: [mv("b4b7")] },
        marks: [
          { kind: "ring", at: [pt("b5")], color: "orange" },
          { kind: "ring", at: [pt("b7")], color: "red" },
          { kind: "arrow", from: pt("b4"), to: pt("b7"), color: "green" },
        ],
      },
    ],
    mistakes: [
      { stage: 0, move: mv("b2b6"), reason: "cannon_blocked" },
      { stage: 0, move: mv("b2c3"), reason: "cannon_line" },
      { stage: 1, move: mv("b4h4"), reason: "cannon_screen" },
    ],
  },
  {
    id: "soldier",
    group: "pieces",
    kind: "practice",
    fen: pos("w", "Ke0 Pe4", "kd9 nd5"),
    marks: [
      { kind: "glow", at: [pt("e5")] },
      { kind: "zone", from: pt("a4"), to: pt("i5"), color: "blue" },
    ],
    stages: [
      { goal: { moves: [mv("e4e5")] }, reply: mv("d9d8") },
      {
        goal: { moves: [mv("e5d5")] },
        marks: [{ kind: "ring", at: [pt("d5")], color: "red" }],
      },
    ],
    mistakes: [
      { stage: 0, move: mv("e4d4"), reason: "soldier_side" },
      { stage: 0, move: mv("e4e3"), reason: "soldier_back" },
      { stage: 1, move: mv("e5e4"), reason: "soldier_back" },
      { stage: 1, move: mv("e5e7"), reason: "soldier_step" },
    ],
  },
  // ---------------------------------------------------------- 规则
  {
    id: "check",
    group: "rules",
    kind: "practice",
    fen: pos("w", "Kd0 Ra5", "ke9"),
    marks: [{ kind: "ring", at: [pt("e9")], color: "red" }],
    stages: [{ goal: { kind: "check" } }],
    mistakes: [
      { move: mv("a5b6"), reason: "chariot_line" },
      { move: mv("a5a6"), reason: "not_check" },
    ],
  },
  {
    id: "who-checks",
    group: "rules",
    kind: "quiz",
    fen: pos("b", "Kd0 Ce2 Ra1 Nc5", "ke9 pe6"),
    marks: [{ kind: "ring", at: [pt("e9")], color: "red" }],
    answer: { squares: [pt("e2")] },
  },
  {
    id: "escape",
    group: "rules",
    kind: "practice",
    fen: pos("w", "Ke0 Ra5 Nc2", "kf9 re5"),
    marks: [
      { kind: "ring", at: [pt("e0")], color: "red" },
      { kind: "arrow", from: pt("e5"), to: pt("e0"), color: "red" },
    ],
    stages: [{ goal: { kind: "any" } }],
    outcome: escapeOutcome,
    mistakes: [
      { move: mv("a5a6"), reason: "in_check" },
      { move: mv("e0e1"), reason: "in_check" },
      { move: mv("e0f0"), reason: "flying_general" },
    ],
  },
  {
    id: "flying",
    group: "rules",
    kind: "quiz",
    fen: pos("w", "Ke0 Ne4", "ke9"),
    marks: [
      { kind: "ring", at: pts("e0 e9"), color: "red" },
      {
        kind: "arrow",
        from: pt("e4"),
        to: pt("c5"),
        via: pt("d4"),
        color: "pencil",
      },
    ],
    answer: { choice: 1 },
  },
  {
    id: "checkmate",
    group: "rules",
    kind: "quiz",
    fen: pos("b", "Kd0 Ra9 Pe7", "ke9"),
    marks: [
      { kind: "ring", at: [pt("e9")], color: "red" },
      { kind: "cross", at: pts("d9 f9 e8") },
    ],
    answer: { choice: 1 },
  },
  {
    id: "stalemate",
    group: "rules",
    kind: "quiz",
    fen: pos("b", "Ke0 Pd7", "kd9"),
    marks: [
      { kind: "ring", at: [pt("d9")], color: "blue" },
      { kind: "cross", at: pts("d8 e9") },
    ],
    answer: { choice: 0 },
  },
  // ---------------------------------------------------------- 小练习
  {
    id: "drill-1",
    group: "drills",
    kind: "practice",
    fen: pos("w", "Kd0 Ra0 Pe7", "ke9"),
    stages: [{ goal: { kind: "mate" } }],
    mistakes: [{ move: mv("a0a8"), reason: "not_mate" }],
  },
  {
    id: "drill-2",
    group: "drills",
    kind: "practice",
    fen: pos("w", "Kd0 Cb2 Ne7", "ke9"),
    stages: [{ goal: { kind: "mate" } }],
    mistakes: [{ move: mv("b2b9"), reason: "not_mate" }],
  },
  {
    id: "drill-3",
    group: "drills",
    kind: "practice",
    fen: pos("w", "Kd0 Ra8 Rb0", "ke9"),
    stages: [{ goal: { kind: "mate" } }],
    mistakes: [{ move: mv("a8a9"), reason: "not_mate" }],
  },
  // ---------------------------------------------------------- 毕业实战
  {
    id: "graduation",
    group: "battle",
    kind: "battle",
    fen: pos("w", "Kd0 Ra0 Nc2", "ke8 ad9 af7"),
    side: "r",
  },
];

export const XIANGQI_COURSE: Course = { variant: "xiangqi", steps };

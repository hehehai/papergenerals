/**
 * 日本将棋新手教程 (Japanese Shogi beginner course): 8 progressive interactive
 * steps covering the 9×9 board & King, Pawn/Lance/Knight, Gold/Silver,
 * Rook/Bishop, Promotion (成金/龙王/龙马), Captures & Drops (持驹打入),
 * the Two Taboos (二步/打步诘), and a classic 1-move Atama-kin Tsume (打入头金).
 *
 * The words live in `shogi.content.ts` (`learn-shogi`). Every position,
 * right move, reply, and expected mistake is verified in
 * `game/__tests__/learn-shogi.test.ts`.
 */
import {
  emptyBoardOf,
  emptyShogiHands,
  fromUsiSquare,
  type Move,
  type ShogiHandPieceType,
  type ShogiPieceType,
  type Side,
  type Square,
  toSfen,
} from "@papergenerals/game";
import type { Course } from "./types";

/** USI square (`"5i"`, `"5a"`, `"2h"`) → internal `[x, y]`. */
export const sq = (s: string): Square => {
  const out = fromUsiSquare(s);
  if (!out) throw new Error(`Bad shogi square: ${s}`);
  return out;
};

/** Board move helper (`mv("5h", "5g")` or `mv("5d", "5c", { promote: true })`). */
export const mv = (
  from: string,
  to: string,
  opts?: { promote?: boolean }
): Move => ({
  from: sq(from),
  to: sq(to),
  ...(opts?.promote !== undefined ? { promote: opts.promote } : {}),
});

/** Drop move helper (`dropMv("G", "5b")`). */
export const dropMv = (piece: ShogiHandPieceType, to: string): Move => ({
  from: null,
  drop: piece,
  to: sq(to),
});

/**
 * Build a Shogi SFEN from piece placements and optional hands.
 * `pieces`: `[side, type, square]`, where `"r"` = Sente (先手) and `"b"` = Gote (后手).
 */
export function pos(
  pieces: [Side, ShogiPieceType, string][],
  opts: {
    turn?: Side;
    hands?: Partial<Record<Side, Partial<Record<ShogiHandPieceType, number>>>>;
  } = {}
): string {
  const board = emptyBoardOf(9, 9);
  let id = 1;
  for (const [side, type, atSq] of pieces) {
    const [x, y] = sq(atSq);
    board[y]![x] = { id: id++, side, type };
  }
  const hands = emptyShogiHands();
  if (opts.hands?.r) Object.assign(hands.r, opts.hands.r);
  if (opts.hands?.b) Object.assign(hands.b, opts.hands.b);
  return toSfen(board, hands, opts.turn ?? "r", 1);
}

export const SHOGI_COURSE: Course = {
  variant: "shogi",
  steps: [
    // 1. 9×9 board, Sente vs Gote, King movement
    {
      id: "board-king",
      group: "board",
      kind: "practice",
      fen: pos([
        ["b", "K", "5a"],
        ["r", "K", "5h"],
      ]),
      marks: [
        { kind: "ring", at: [sq("5h")], color: "orange" },
        {
          kind: "dots",
          at: [
            sq("6g"),
            sq("5g"),
            sq("4g"),
            sq("6h"),
            sq("4h"),
            sq("6i"),
            sq("5i"),
            sq("4i"),
          ],
          color: "blue",
        },
      ],
      stages: [
        {
          goal: {
            moves: [
              mv("5h", "6g"),
              mv("5h", "5g"),
              mv("5h", "4g"),
              mv("5h", "6h"),
              mv("5h", "4h"),
              mv("5h", "6i"),
              mv("5h", "5i"),
              mv("5h", "4i"),
            ],
          },
          hint: mv("5h", "5g"),
        },
      ],
      mistakes: [{ move: mv("5h", "5f"), reason: "king_step" }],
    },

    // 2. Pawn, Lance & Knight
    {
      id: "pawn-lance-knight",
      group: "pieces",
      kind: "practice",
      fen: pos([
        ["b", "K", "5a"],
        ["b", "S", "1d"],
        ["r", "P", "5g"],
        ["r", "P", "2g"],
        ["r", "N", "2h"],
        ["r", "L", "1i"],
        ["r", "K", "5i"],
      ]),
      stages: [
        {
          marks: [
            { kind: "ring", at: [sq("5g")], color: "orange" },
            { kind: "dots", at: [sq("5f")], color: "blue" },
          ],
          goal: { moves: [mv("5g", "5f")] },
          reply: mv("5a", "4a"),
        },
        {
          marks: [
            { kind: "ring", at: [sq("1i")], color: "orange" },
            { kind: "arrow", from: sq("1i"), to: sq("1d"), color: "green" },
            { kind: "ring", at: [sq("1d")], color: "red" },
          ],
          goal: { moves: [mv("1i", "1d")] },
          reply: mv("4a", "5a"),
        },
        {
          marks: [
            { kind: "ring", at: [sq("2h")], color: "orange" },
            { kind: "dots", at: [sq("3f"), sq("1f")], color: "blue" },
          ],
          goal: { moves: [mv("2h", "3f"), mv("2h", "1f")] },
          hint: mv("2h", "3f"),
        },
      ],
      mistakes: [
        { stage: 0, move: mv("5g", "6g"), reason: "pawn_step" },
        { stage: 1, move: mv("1i", "2i"), reason: "lance_line" },
        { stage: 2, move: mv("2h", "2f"), reason: "knight_shape" },
      ],
    },

    // 3. Gold General & Silver General
    {
      id: "gold-silver",
      group: "pieces",
      kind: "practice",
      fen: pos([
        ["b", "K", "5a"],
        ["r", "G", "6f"],
        ["r", "S", "4f"],
        ["r", "K", "5i"],
      ]),
      stages: [
        {
          marks: [
            { kind: "ring", at: [sq("6f")], color: "orange" },
            {
              kind: "dots",
              at: [sq("7e"), sq("6e"), sq("5e"), sq("7f"), sq("5f"), sq("6g")],
              color: "blue",
            },
            { kind: "cross", at: [sq("7g"), sq("5g")] },
          ],
          goal: {
            moves: [
              mv("6f", "7e"),
              mv("6f", "6e"),
              mv("6f", "5e"),
              mv("6f", "7f"),
              mv("6f", "5f"),
              mv("6f", "6g"),
            ],
          },
          hint: mv("6f", "6e"),
          reply: mv("5a", "4a"),
        },
        {
          marks: [
            { kind: "ring", at: [sq("4f")], color: "orange" },
            {
              kind: "dots",
              at: [sq("5e"), sq("4e"), sq("3e"), sq("5g"), sq("3g")],
              color: "blue",
            },
            { kind: "cross", at: [sq("5f"), sq("3f"), sq("4g")] },
          ],
          goal: { moves: [mv("4f", "3g"), mv("4f", "5g")] },
          hint: mv("4f", "3g"),
        },
      ],
      mistakes: [
        { stage: 0, move: mv("6f", "5g"), reason: "gold_step" },
        { stage: 1, move: mv("4f", "4g"), reason: "silver_step" },
      ],
    },

    // 4. Rook & Bishop
    {
      id: "rook-bishop",
      group: "pieces",
      kind: "practice",
      fen: pos([
        ["b", "K", "5a"],
        ["b", "L", "2d"],
        ["b", "S", "4d"],
        ["r", "R", "2h"],
        ["r", "B", "8h"],
        ["r", "K", "5i"],
      ]),
      stages: [
        {
          marks: [
            { kind: "ring", at: [sq("2h")], color: "orange" },
            { kind: "arrow", from: sq("2h"), to: sq("2d"), color: "green" },
            { kind: "ring", at: [sq("2d")], color: "red" },
          ],
          goal: { moves: [mv("2h", "2d")] },
          reply: mv("5a", "6a"),
        },
        {
          marks: [
            { kind: "ring", at: [sq("8h")], color: "orange" },
            { kind: "arrow", from: sq("8h"), to: sq("4d"), color: "green" },
            { kind: "ring", at: [sq("4d")], color: "red" },
          ],
          goal: { moves: [mv("8h", "4d")] },
        },
      ],
      mistakes: [
        { stage: 0, move: mv("2h", "3g"), reason: "rook_line" },
        { stage: 1, move: mv("8h", "8d"), reason: "bishop_diagonal" },
      ],
    },

    // 5. Promotion in the enemy camp (Tokin / Dragon / Horse)
    {
      id: "promotion",
      group: "rules",
      kind: "practice",
      fen: pos([
        ["b", "K", "9a"],
        ["r", "P", "5d"],
        ["r", "R", "2d"],
        ["r", "B", "7d"],
        ["r", "K", "5i"],
      ]),
      stages: [
        {
          marks: [
            { kind: "ring", at: [sq("5d")], color: "orange" },
            { kind: "arrow", from: sq("5d"), to: sq("5c"), color: "green" },
          ],
          goal: { moves: [mv("5d", "5c", { promote: true })] },
          reply: mv("9a", "8a"),
        },
        {
          marks: [
            { kind: "ring", at: [sq("2d")], color: "orange" },
            { kind: "arrow", from: sq("2d"), to: sq("2c"), color: "green" },
          ],
          goal: { moves: [mv("2d", "2c", { promote: true })] },
          reply: mv("8a", "9a"),
        },
        {
          marks: [
            { kind: "ring", at: [sq("7d")], color: "orange" },
            { kind: "arrow", from: sq("7d"), to: sq("6c"), color: "green" },
          ],
          goal: { moves: [mv("7d", "6c", { promote: true })] },
        },
      ],
      mistakes: [
        {
          stage: 0,
          move: mv("5d", "5c", { promote: false }),
          reason: "not_task",
        },
      ],
    },

    // 6. Captures become hand pieces & Drops
    {
      id: "capture-drop",
      group: "rules",
      kind: "practice",
      fen: pos([
        ["b", "K", "5a"],
        ["b", "G", "3d"],
        ["r", "R", "3f"],
        ["r", "K", "5i"],
      ]),
      stages: [
        {
          marks: [
            { kind: "ring", at: [sq("3f")], color: "orange" },
            { kind: "arrow", from: sq("3f"), to: sq("3d"), color: "green" },
            { kind: "ring", at: [sq("3d")], color: "red" },
          ],
          goal: { moves: [mv("3f", "3d")] },
          reply: mv("5a", "4a"),
        },
        {
          marks: [{ kind: "ring", at: [sq("5c")], color: "green" }],
          goal: { moves: [dropMv("G", "5c")] },
          hint: dropMv("G", "5c"),
        },
      ],
      mistakes: [
        { stage: 1, move: dropMv("G", "3d"), reason: "drop_occupied" },
      ],
    },

    // 7. The two classic pawn-drop taboos: Nifu & Uchifuzume
    {
      id: "taboos",
      group: "rules",
      kind: "quiz",
      fen: pos(
        [
          ["b", "K", "1a"],
          ["b", "L", "2a"],
          ["r", "G", "1c"],
          ["r", "P", "5f"],
          ["r", "K", "5i"],
        ],
        { hands: { r: { P: 1 } } }
      ),
      marks: [
        { kind: "ring", at: [sq("5f")], color: "blue" },
        { kind: "cross", at: [sq("5e")] },
        { kind: "ring", at: [sq("1a")], color: "orange" },
        { kind: "cross", at: [sq("1b")] },
      ],
      answer: { choice: 1 },
    },

    // 8. 1-Move Tsume: Atama-kin (Head Gold drop checkmate!)
    {
      id: "tsume-atamakin",
      group: "drills",
      kind: "practice",
      fen: pos(
        [
          ["b", "K", "5a"],
          ["r", "P", "5c"],
          ["r", "K", "5i"],
        ],
        { hands: { r: { G: 1 } } }
      ),
      marks: [
        { kind: "ring", at: [sq("5a")], color: "red" },
        { kind: "ring", at: [sq("5c")], color: "blue" },
        { kind: "dots", at: [sq("5b")], color: "green" },
      ],
      stages: [
        {
          goal: { kind: "mate" },
          hint: dropMv("G", "5b"),
        },
      ],
      mistakes: [{ move: dropMv("G", "4b"), reason: "not_mate" }],
    },
  ],
};

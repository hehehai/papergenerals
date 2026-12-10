/**
 * Verify all Shogi content figures and interactive 「试一试」 puzzles against
 * the authoritative ShogiGame engine:
 * - Every figure SFEN is legal
 * - Every puzzle solution is legal, delivers immediate checkmate, and is the
 *   UNIQUE 1-move checkmate in the position (including all drops and promotion choices).
 */
import {
  SHOGI_HAND_PIECE_TYPES,
  ShogiGame,
  toUsiMove,
} from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import { fenTurn } from "@/components/features/content/board-island";
import { SHOGI_RULE_FIGURES, SHOGI_RULE_PUZZLES } from "../rules/shogi";

describe("Shogi rules figures and puzzles", () => {
  it("every Shogi diagram SFEN is a legal position", () => {
    for (const fig of SHOGI_RULE_FIGURES) {
      const game = new ShogiGame(fig.fen);
      expect(game.over, `${fig.id} should not already be over`).toBe(false);
    }
  });

  it("every Shogi puzzle has a unique 1-move checkmate matching its solution", () => {
    for (const puzzle of SHOGI_RULE_PUZZLES) {
      const game = new ShogiGame(puzzle.fen);
      expect(puzzle.solution).toHaveLength(1);
      const expectedUsi = toUsiMove(puzzle.solution[0]!);

      const mates: string[] = [];
      for (let y = 0; y < 9; y++) {
        for (let x = 0; x < 9; x++) {
          const p = game.board[y]?.[x];
          if (!p || p.side !== game.turn) continue;
          for (const to of game.legalTargets([x, y])) {
            const mode = game.promotionModeAt([x, y], to);
            const choices =
              mode === "forced"
                ? [true]
                : mode === "optional"
                  ? [false, true]
                  : [false];
            for (const promote of choices) {
              const m = promote
                ? { from: [x, y] as [number, number], to, promote: true }
                : { from: [x, y] as [number, number], to };
              const copy = new ShogiGame(puzzle.fen);
              const res = copy.play(m, copy.turn);
              if (res.ok && copy.over && copy.result === game.turn) {
                mates.push(toUsiMove(m));
              }
            }
          }
        }
      }
      for (const pt of SHOGI_HAND_PIECE_TYPES) {
        if ((game.hands[game.turn][pt] ?? 0) <= 0) continue;
        for (const to of game.legalDropTargets(pt)) {
          const m = { from: null, drop: pt, to };
          const copy = new ShogiGame(puzzle.fen);
          const res = copy.play(m, copy.turn);
          if (res.ok && copy.over && copy.result === game.turn) {
            mates.push(toUsiMove(m));
          }
        }
      }

      expect(mates, `${puzzle.id} 1-move mates`).toEqual([expectedUsi]);
    }
  });

  it("Dragon King puzzle does NOT checkmate if Rook declines promotion", () => {
    const dragon = SHOGI_RULE_PUZZLES.find((p) => p.key === "dragon")!;
    const game = new ShogiGame(dragon.fen);
    const unpromoted = { ...dragon.solution[0]!, promote: false };
    const res = game.play(unpromoted, game.turn);
    expect(res.ok).toBe(true);
    expect(game.over).toBe(false);
  });

  it("fenTurn maps Shogi SFEN b->Sente('r') and w->Gote('b') without breaking chess/xiangqi", () => {
    for (const puzzle of SHOGI_RULE_PUZZLES) {
      expect(fenTurn(puzzle.fen, "shogi")).toBe("r");
    }
    expect(fenTurn("4k4/9/9/9/9/9/9/9/4K4 w - 1", "shogi")).toBe("b");
    expect(
      fenTurn(
        "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
        "chess"
      )
    ).toBe("r");
    expect(
      fenTurn(
        "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1",
        "chess"
      )
    ).toBe("b");
  });
});

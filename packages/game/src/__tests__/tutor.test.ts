import { describe, expect, it } from "vite-plus/test";
import type { Move } from "../board";
import { boardFromFen, isLegalMove } from "../xiangqi/rules";
import { whyIllegalXiangqi } from "../xiangqi/explain";
import { legalMovesOf, tutorMove } from "../tutor";
import { createGame } from "../variant-rules";
import { mulberry32 } from "../xiangqi/engine/search";

const m = (fx: number, fy: number, tx: number, ty: number): Move => ({
  from: [fx, fy],
  to: [tx, ty],
});

function why(fen: string, move: Move) {
  const { board, turn } = boardFromFen(fen);
  const reason = whyIllegalXiangqi(board, turn, move);
  // The explainer agrees with the rules on legality.
  expect(reason === null).toBe(isLegalMove(board, turn, move));
  return reason;
}

describe("whyIllegalXiangqi", () => {
  it("explains every kind of illegal move", () => {
    const start =
      "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR w";
    expect(why(start, m(1, 2, 1, 9))).toBeNull(); // 炮二进七 takes the horse
    expect(why(start, m(4, 4, 4, 5))).toBe("no_piece");
    expect(why(start, m(0, 6, 0, 5))).toBe("not_your_piece");
    expect(why(start, m(0, 0, 1, 0))).toBe("own_piece");
    expect(why(start, m(0, 0, 0, 3))).toBe("own_piece");
    expect(why(start, m(0, 0, 0, 2))).toBeNull();
    expect(why(start, m(0, 0, 0, 4))).toBe("chariot_blocked");
    expect(why(start, m(0, 0, 1, 1))).toBe("chariot_line");
    expect(why(start, m(1, 0, 3, 1))).toBe("horse_leg"); // 蹩马腿 by the 相 on c1
    expect(why(start, m(1, 0, 2, 2))).toBeNull();
    expect(why(start, m(1, 0, 1, 2))).toBe("own_piece");
    expect(why(start, m(1, 0, 1, 1))).toBe("horse_shape");
    expect(why(start, m(1, 2, 1, 5))).toBeNull();
    // Taking the black cannon with nothing in between: no 炮架.
    expect(why(start, m(1, 2, 1, 7))).toBe("cannon_screen");
    expect(why(start, m(1, 2, 1, 6))).toBeNull();
    expect(why("3k5/9/9/9/9/9/9/9/2N6/2C1K4 w", m(2, 0, 2, 5))).toBe(
      "cannon_blocked"
    );
    expect(why(start, m(1, 2, 2, 4))).toBe("cannon_line");
    expect(why(start, m(0, 3, 1, 3))).toBe("soldier_side");
    expect(why(start, m(0, 3, 0, 2))).toBe("soldier_back");
    expect(why(start, m(0, 3, 0, 5))).toBe("soldier_step");
    expect(why(start, m(2, 0, 4, 2))).toBeNull();
    expect(why(start, m(2, 0, 3, 1))).toBe("elephant_shape");
    expect(why(start, m(3, 0, 4, 1))).toBeNull();
    expect(why(start, m(3, 0, 3, 1))).toBe("advisor_step");
    expect(why(start, m(4, 0, 4, 1))).toBeNull();
    expect(why(start, m(4, 0, 5, 1))).toBe("general_step");
    expect(why(start, m(1, 2, 1, 2))).toBe("same_square");
  });

  it("knows 塞象眼, the river, the palace and soldiers across the river", () => {
    // Red elephant c1, its eye d2 taken by a horse.
    expect(why("3k5/9/9/9/9/9/9/9/3N5/2B1K4 w", m(2, 0, 4, 2))).toBe(
      "elephant_eye"
    );
    expect(why("3k5/9/9/9/9/2B6/9/9/9/4K4 w", m(2, 4, 4, 6))).toBe(
      "elephant_river"
    );
    expect(why("3k5/9/9/9/9/9/9/9/4K4/9 w", m(4, 1, 4, 3))).toBe(
      "general_palace"
    );
    expect(why("3k5/9/9/9/9/9/9/9/5K3/9 w", m(5, 1, 6, 1))).toBe(
      "general_palace"
    );
    expect(why("3k5/9/9/9/9/9/9/9/4A4/5K3 w", m(4, 1, 6, 3))).toBe(
      "advisor_palace"
    );
    // Across the river: sideways is fine, backwards still isn't.
    expect(why("3k5/9/9/4P4/9/9/9/9/9/4K4 w", m(4, 6, 3, 6))).toBeNull();
    expect(why("3k5/9/9/4P4/9/9/9/9/9/4K4 w", m(4, 6, 4, 5))).toBe(
      "soldier_back"
    );
    // A cannon jumping two screens.
    expect(why("3k5/9/9/9/2r6/2P6/2P6/9/9/2C1K4 w", m(2, 0, 2, 5))).toBe(
      "cannon_screen"
    );
    expect(why("3k5/9/9/9/2r6/9/2P6/9/9/2C1K4 w", m(2, 0, 2, 5))).toBeNull();
  });

  it("explains checks: flying general, still in check, walking into check", () => {
    // The red chariot on e2 is all that separates the generals.
    expect(why("4k4/9/9/9/9/9/9/9/4R4/4K4 w", m(4, 1, 0, 1))).toBe(
      "flying_general"
    );
    // Red is in check from the black chariot on d10's file.
    expect(why("3r1k3/9/9/9/9/9/9/9/9/3K5 w", m(3, 0, 3, 1))).toBe("in_check");
    expect(why("3r1k3/9/9/9/9/9/9/9/9/3K5 w", m(3, 0, 4, 0))).toBeNull();
    // Stepping onto the black chariot's file.
    expect(why("5k3/9/9/9/9/5r3/9/9/9/4K4 w", m(4, 0, 5, 0))).toBe(
      "self_check"
    );
  });
});

describe("tutorMove", () => {
  it("only plays legal moves and takes a hanging piece", () => {
    // The red chariot next to the black general, unprotected: taken.
    const fen = "4k4/4R4/9/9/9/9/9/9/9/3K5 b";
    const move = tutorMove("xiangqi", fen, [], { rng: mulberry32(3) });
    expect(move).toEqual(m(4, 9, 4, 8));
  });

  it("leaves a protected piece alone", () => {
    // The chariot on e9 is protected by the soldier on e8.
    const fen = "4k4/4R4/4P4/9/9/9/9/9/9/4K4 b";
    for (let seed = 1; seed < 20; seed++) {
      const move = tutorMove("xiangqi", fen, [], { rng: mulberry32(seed) });
      expect(move).not.toEqual(m(4, 9, 4, 8));
      const game = createGame("xiangqi", fen);
      expect(legalMovesOf(game)).toContainEqual(move);
    }
  });

  it("returns null when the game is over", () => {
    expect(tutorMove("xiangqi", "R3k4/9/4P4/9/9/9/9/9/9/3K5 b", [])).toBeNull();
  });
});

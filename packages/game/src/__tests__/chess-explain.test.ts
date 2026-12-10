/**
 * whyIllegalChess: every reason a beginner can get, and agreement with
 * chess.js on what is legal (every move of every piece, in the positions of
 * random games).
 */
import { Chess } from "chess.js";
import { describe, expect, it } from "vite-plus/test";
import type { Move } from "../board";
import { CHESS_START_FEN } from "../chess/game";
import { whyIllegalChess } from "../chess/explain";
import { squareName, squareOf } from "../chess/squares";
import { mulberry32 } from "../xiangqi/engine/search";

/** "e2e4" → Move. */
const mv = (uci: string): Move => ({
  from: squareOf(uci.slice(0, 2)),
  to: squareOf(uci.slice(2, 4)),
});

/** chess.js says whether a from → to move is legal (any promotion). */
function legal(fen: string, move: Move) {
  const chess = new Chess(fen);
  return chess
    .moves({ verbose: true })
    .some(
      (m) => m.from === squareName(move.from!) && m.to === squareName(move.to)
    );
}

function why(fen: string, uci: string) {
  const move = mv(uci);
  const reason = whyIllegalChess(fen, move);
  expect(reason === null, `${uci} in ${fen}`).toBe(legal(fen, move));
  return reason;
}

describe("whyIllegalChess", () => {
  it("explains the shape of every piece's move", () => {
    const s = CHESS_START_FEN;
    expect(why(s, "e2e4")).toBeNull();
    expect(why(s, "e2e3")).toBeNull();
    expect(why(s, "g1f3")).toBeNull();
    expect(why(s, "e4e5")).toBe("no_piece");
    expect(why(s, "e7e5")).toBe("not_your_piece");
    expect(why(s, "a1a2")).toBe("own_piece");
    expect(why(s, "e2e5")).toBe("pawn_step");
    expect(why(s, "e2d3")).toBe("pawn_diagonal");
    expect(why(s, "g1g3")).toBe("knight_shape");
    expect(why(s, "g1e2")).toBe("own_piece");
    const open = "4k3/8/8/8/8/8/1P6/R1B1KQ2 w - - 0 1";
    expect(why(open, "a1b2")).toBe("own_piece");
    expect(why(open, "a1b3")).toBe("rook_line");
    expect(why(open, "a1a8")).toBeNull();
    expect(why("4k3/8/8/8/8/n7/8/R3K3 w - - 0 1", "a1a8")).toBe("rook_blocked");
    expect(why(open, "c1c2")).toBe("bishop_diagonal");
    expect(why(open, "c1a3")).toBe("bishop_blocked");
    expect(why(open, "c1h6")).toBeNull();
    expect(why(open, "f1g3")).toBe("queen_line");
    expect(why(open, "f1f8")).toBeNull();
    expect(why("4k3/8/8/8/8/8/5n2/4KQ2 w - - 0 1", "f1f8")).toBe(
      "queen_blocked"
    );
    expect(why(open, "e1e3")).toBe("king_step");
    expect(why(open, "e1d2")).toBeNull();
  });

  it("knows how pawns move", () => {
    const fen = "4k3/8/8/3p4/4P3/8/2P5/4K3 w - - 0 1";
    expect(why(fen, "e4d5")).toBeNull();
    expect(why(fen, "e4e3")).toBe("pawn_back");
    expect(why(fen, "e4f4")).toBe("pawn_sideways");
    expect(why(fen, "e4e6")).toBe("pawn_double");
    expect(why(fen, "e4f5")).toBe("pawn_diagonal");
    expect(why(fen, "c2c4")).toBeNull();
    expect(why(fen, "c2c5")).toBe("pawn_step");
    // Blocked straight ahead: pawns don't capture forwards.
    const blocked = "4k3/8/8/4p3/4P3/8/8/4K3 w - - 0 1";
    expect(why(blocked, "e4e5")).toBe("pawn_blocked");
    expect(why("4k3/8/8/8/8/2n5/2P5/4K3 w - - 0 1", "c2c4")).toBe(
      "pawn_blocked"
    );
    // Black pawns go down.
    expect(why("4k3/3p4/8/8/8/8/8/4K3 b - - 0 1", "d7d5")).toBeNull();
    expect(why("4k3/8/8/3p4/8/8/8/4K3 b - - 0 1", "d5d6")).toBe("pawn_back");
  });

  it("knows en passant, and that it is only right away", () => {
    const now = "4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1";
    expect(why(now, "e5d6")).toBeNull();
    const late = "4k3/8/8/3pP3/8/8/8/4K3 w - - 0 1";
    expect(why(late, "e5d6")).toBe("en_passant_late");
    // En passant that would expose the king along the rank.
    const pinned = "8/8/8/K2pP2r/8/8/8/4k3 w - d6 0 1";
    expect(why(pinned, "e5d6")).toBe("self_check");
  });

  it("knows every condition of castling", () => {
    const ok = "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1";
    expect(why(ok, "e1g1")).toBeNull();
    expect(why(ok, "e1c1")).toBeNull();
    expect(why("r3k2r/8/8/8/8/8/8/R3K2R b KQkq - 0 1", "e8g8")).toBeNull();
    expect(why("r3k2r/8/8/8/8/8/8/R3K2R w Qkq - 0 1", "e1g1")).toBe(
      "castle_moved"
    );
    expect(why("r3k2r/8/8/8/8/8/8/R3KB1R w KQkq - 0 1", "e1g1")).toBe(
      "castle_blocked"
    );
    expect(why("r3k2r/8/8/8/8/8/8/R2QK2R w KQkq - 0 1", "e1c1")).toBe(
      "castle_blocked"
    );
    expect(why("r3k2r/8/8/8/4r3/8/8/R3K2R w KQkq - 0 1", "e1g1")).toBe(
      "castle_in_check"
    );
    expect(why("r3k2r/8/8/8/2b5/8/8/R3K2R w KQkq - 0 1", "e1g1")).toBe(
      "castle_through_check"
    );
    expect(why("r3k2r/8/8/8/2b5/8/8/R3K2R w KQkq - 0 1", "e1c1")).toBeNull();
    expect(why("r3k2r/8/8/8/8/b7/8/R3K2R w KQkq - 0 1", "e1c1")).toBe(
      "castle_into_check"
    );
    // b1 may be attacked when castling long.
    expect(why("r3k2r/8/8/8/8/8/8/Rr2K2R w KQkq - 0 1", "e1c1")).toBe(
      "castle_blocked"
    );
    expect(why("1r2k2r/8/8/8/8/8/8/R3K2R w KQk - 0 1", "e1c1")).toBeNull();
  });

  it("knows checks: into, still in, and pinned pieces", () => {
    expect(why("4k3/8/8/8/8/8/3r4/4K3 w - - 0 1", "e1e2")).toBe(
      "king_into_check"
    );
    expect(why("4k3/8/8/8/8/8/8/3rK3 w - - 0 1", "e1f1")).toBe(
      "king_into_check"
    );
    expect(why("4k3/8/8/8/8/8/8/3rK3 w - - 0 1", "e1d1")).toBeNull();
    expect(why("4k3/4r3/8/8/8/8/P7/4K3 w - - 0 1", "a2a3")).toBe("in_check");
    expect(why("4k3/4r3/8/8/8/8/4B3/4K3 w - - 0 1", "e2d3")).toBe("self_check");
    expect(why("4k3/8/8/8/8/8/8/4K2r w - - 0 1", "e1f1")).toBe(
      "king_into_check"
    );
  });

  it("agrees with chess.js in random games (every from → to of the side to move)", () => {
    const rng = mulberry32(7);
    let checked = 0;
    for (let g = 0; g < 16; g++) {
      const chess = new Chess();
      for (let ply = 0; ply < 70 && !chess.isGameOver(); ply++) {
        const fen = chess.fen();
        const board = chess.board();
        const legalSet = new Set(
          chess.moves({ verbose: true }).map((m) => m.from + m.to)
        );
        for (let fy = 0; fy < 8; fy++)
          for (let fx = 0; fx < 8; fx++) {
            const p = board[7 - fy]![fx];
            if (!p || p.color !== chess.turn()) continue;
            for (let ty = 0; ty < 8; ty++)
              for (let tx = 0; tx < 8; tx++) {
                const move: Move = { from: [fx, fy], to: [tx, ty] };
                const reason = whyIllegalChess(fen, move);
                const name = squareName(move.from!) + squareName(move.to);
                if ((reason === null) !== legalSet.has(name))
                  throw new Error(
                    `${fen}: ${squareName(move.from!)}${squareName(move.to)} → ${reason}`
                  );
                checked++;
              }
          }
        const moves = chess.moves();
        chess.move(moves[Math.floor(rng() * moves.length)]!);
      }
    }
    expect(checked).toBeGreaterThan(50_000);
  }, 60_000);
});

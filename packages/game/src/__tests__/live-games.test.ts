import { describe, expect, it } from "vite-plus/test";
import {
  boardText,
  createGame,
  gameFromMoves,
  lastMoveText,
  parseBoardText,
  parseLastMove,
  piecesOn,
  type Variant,
} from "../index";

const sorted = (
  list: { side: string; type: string; square: readonly number[] }[]
) =>
  list
    .map((p) => `${p.side}${p.type}${p.square.join(",")}`)
    .sort()
    .join(" ");

describe("boardText (「正在对局」 thumbnails)", () => {
  it("writes the start positions like FEN", () => {
    expect(boardText(createGame("chess").board)).toBe(
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR"
    );
    expect(boardText(createGame("xiangqi").board)).toBe(
      "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAKABNR"
    );
  });

  it("round-trips any position of both games", () => {
    const games: [Variant, ReturnType<typeof gameFromMoves>][] = [
      [
        "chess",
        gameFromMoves("chess", [
          { from: [4, 1], to: [4, 3] },
          { from: [3, 6], to: [3, 4] },
          { from: [4, 3], to: [3, 4] },
        ]),
      ],
      [
        "xiangqi",
        gameFromMoves("xiangqi", [
          { from: [7, 2], to: [4, 2] },
          { from: [7, 9], to: [6, 7] },
          { from: [4, 2], to: [4, 6] },
        ]),
      ],
    ];
    for (const [variant, game] of games) {
      const text = boardText(game.board);
      const parsed = parseBoardText(text, variant)!;
      expect(parsed).not.toBeNull();
      expect(sorted(parsed)).toBe(
        sorted(
          piecesOn(game.board).map(({ piece, square }) => ({
            side: piece.side,
            type: piece.type,
            square,
          }))
        )
      );
    }
  });

  it("refuses text that does not fit the board", () => {
    expect(parseBoardText("8/8/8", "chess")).toBeNull();
    expect(
      parseBoardText("rnbqkbnr/pppppppp/9/8/8/8/PPPPPPPP/RNBQKBNR", "chess")
    ).toBeNull();
    // a xiangqi 炮 on a chess board, a queen on a xiangqi board
    expect(
      parseBoardText("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBCKBNR", "chess")
    ).toBeNull();
    expect(
      parseBoardText(
        "rnbakabnr/9/1c5c1/p1p1p1p1p/9/9/P1P1P1P1P/1C5C1/9/RNBAQABNR",
        "xiangqi"
      )
    ).toBeNull();
    expect(parseBoardText("x".repeat(500), "chess")).toBeNull();
    expect(parseBoardText("<script>/8/8/8/8/8/8/8", "chess")).toBeNull();
  });
});

describe("lastMoveText", () => {
  it("round-trips and checks the board size", () => {
    expect(lastMoveText([4, 1], [4, 3])).toBe("4143");
    expect(parseLastMove("4143", "chess")).toEqual({
      from: [4, 1],
      to: [4, 3],
    });
    expect(parseLastMove("7242", "xiangqi")).toEqual({
      from: [7, 2],
      to: [4, 2],
    });
    expect(parseLastMove("8999", "xiangqi")).toBeNull();
    expect(parseLastMove("8090", "chess")).toBeNull();
    expect(parseLastMove("", "chess")).toBeNull();
    expect(parseLastMove("41-43", "chess")).toBeNull();
  });
});

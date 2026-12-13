/**
 * /players/world-chess-championship-2026 (project threads/72.md): Game 6 is
 * legal and its SAN matches our rules engine, the sacrifice diagram and the
 * "Try it" puzzle match the exact positions of Game 6, and the scoreboard
 * sums up to MATCH_STATUS.score.
 */
import { type ChessGame, createGame, gameFromMoves } from "@papergenerals/game";
import { describe, expect, it } from "vite-plus/test";
import { CHESS_START_FEN } from "../checkmates/scholars-mate";
import {
  GAME6,
  GAME6_PUZZLE,
  GAME6_PUZZLE_FIGURE,
  GAME6_SACRIFICE_FIGURE,
  game6Moves,
  MATCH_GAMES,
  MATCH_STATUS,
} from "../players/wcc-2026";

describe("world chess championship 2026: Game 6", () => {
  it("is legal, 25 full moves (50 plies), and its SAN matches our rules", () => {
    const g = gameFromMoves("chess", game6Moves(), CHESS_START_FEN);
    expect(g.moves.map((m) => m.notation)).toEqual(GAME6.san);
    expect(GAME6.san).toHaveLength(50);
  });

  it("sacrifice diagram matches the exact position before 13...Rxf3", () => {
    const before = gameFromMoves(
      "chess",
      game6Moves().slice(0, 25),
      CHESS_START_FEN
    );
    expect((before as ChessGame).fen.split(" ").slice(0, 4)).toEqual(
      GAME6_SACRIFICE_FIGURE.fen.split(" ").slice(0, 4)
    );
  });

  it("the puzzle matches Game 6 before 23...Na4 and its solution is legal", () => {
    const before = gameFromMoves(
      "chess",
      game6Moves().slice(0, GAME6_PUZZLE.ply),
      CHESS_START_FEN
    );
    expect((before as ChessGame).fen.split(" ").slice(0, 4)).toEqual(
      GAME6_PUZZLE.fen.split(" ").slice(0, 4)
    );
    expect(GAME6_PUZZLE_FIGURE.fen).toBe(GAME6_PUZZLE.fen);
    expect(createGame("chess", GAME6_PUZZLE.fen).over).toBe(false);

    const played = gameFromMoves(
      "chess",
      GAME6_PUZZLE.solution,
      GAME6_PUZZLE.fen
    );
    expect(played.moves.map((m) => m.notation)).toEqual([
      "Na4",
      "Re2",
      "Naxb2",
    ]);
  });
});

describe("world chess championship 2026: scoreboard", () => {
  it("has 14 scheduled games and sums to MATCH_STATUS.score", () => {
    expect(MATCH_GAMES).toHaveLength(14);
    let sindarov = 0;
    let gukesh = 0;
    let played = 0;
    for (const g of MATCH_GAMES) {
      if (g.result === "pending" || g.result === "unused") continue;
      played++;
      if (g.result === "1/2-1/2") {
        sindarov += 0.5;
        gukesh += 0.5;
      } else if (g.result === "1-0") {
        if (g.white === "sindarov") sindarov += 1;
        else gukesh += 1;
      } else if (g.result === "0-1") {
        if (g.white === "sindarov") gukesh += 1;
        else sindarov += 1;
      }
    }
    expect(MATCH_STATUS.finished).toBe(true);
    expect(played).toBe(13);
    expect(played).toBe(MATCH_STATUS.playedGames);
    expect(sindarov).toBe(7.5);
    expect(gukesh).toBe(5.5);
    expect(sindarov).toBe(MATCH_STATUS.score.sindarov);
    expect(gukesh).toBe(MATCH_STATUS.score.gukesh);
  });
});

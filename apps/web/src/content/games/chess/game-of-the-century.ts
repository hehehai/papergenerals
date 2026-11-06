/**
 * 世纪之局 / The Game of the Century: Donald Byrne – Robert James (Bobby)
 * Fischer, Third Rosenwald Trophy, Marshall Chess Club, New York,
 * 17 October 1956. Fischer was 13 (born 9 March 1943). Hans Kmoch called
 * it 「The Game of the Century」 in Chess Review, December 1956 (page 374),
 * comparing it with games by other young prodigies.
 *
 * Moves: Wikipedia 「Game of the Century (chess)」, chessgames.com game
 * 1008361 and Edward Winter, 「The Byrne v Fischer 'Game of the Century'」
 * (chesshistory.com) give the same 82 plies. Round 8 is from chessgames.com
 * and Winter (after Spence's tournament book); Brady's biography says the
 * seventh round, so the page does not mention the round.
 *
 * Draft (#13): checked with /tmp/c13/scripts (chess.js); move judgements
 * on the page checked with Stockfish 18 (#15 review).
 * Words: game-game-of-the-century.content.ts
 * (`game-game-of-the-century-page`).
 */
import { cmv, sq, sqs } from "../../coords";
import type { ChessFamousGame } from "../types";

export const GAME_OF_THE_CENTURY: ChessFamousGame = {
  slug: "game-of-the-century",
  variant: "chess",
  cover: "game-of-the-century-be6",
  level: "harder",
  pgn: `[Event "Third Rosenwald Trophy"]
[Site "New York, Marshall Chess Club"]
[Date "1956.10.17"]
[Round "8"]
[White "Donald Byrne"]
[Black "Robert James Fischer"]
[Result "0-1"]
[ECO "D92"]

1. Nf3 Nf6 2. c4 g6 3. Nc3 Bg7 4. d4 O-O 5. Bf4 d5 6. Qb3 dxc4 7. Qxc4 c6 8.
e4 Nbd7 9. Rd1 Nb6 10. Qc5 Bg4 11. Bg5 Na4 12. Qa3 Nxc3 13. bxc3 Nxe4 14. Bxe7
Qb6 15. Bc4 Nxc3 16. Bc5 Rfe8+ 17. Kf1 Be6 18. Bxb6 Bxc4+ 19. Kg1 Ne2+ 20. Kf1
Nxd4+ 21. Kg1 Ne2+ 22. Kf1 Nc3+ 23. Kg1 axb6 24. Qb4 Ra4 25. Qxb6 Nxd1 26. h3
Rxa2 27. Kh2 Nxf2 28. Re1 Rxe1 29. Qd8+ Bf8 30. Nxe1 Bd5 31. Nf3 Ne4 32. Qb8
b5 33. h4 h5 34. Ne5 Kg7 35. Kg1 Bc5+ 36. Kf1 Ng3+ 37. Ke1 Bb4+ 38. Kd1 Bb3+
39. Kc1 Ne2+ 40. Kb1 Nc3+ 41. Kc1 Rc2# 0-1`,
  san: [
    "Nf3",
    "Nf6",
    "c4",
    "g6",
    "Nc3",
    "Bg7",
    "d4",
    "O-O",
    "Bf4",
    "d5",
    "Qb3",
    "dxc4",
    "Qxc4",
    "c6",
    "e4",
    "Nbd7",
    "Rd1",
    "Nb6",
    "Qc5",
    "Bg4",
    "Bg5",
    "Na4",
    "Qa3",
    "Nxc3",
    "bxc3",
    "Nxe4",
    "Bxe7",
    "Qb6",
    "Bc4",
    "Nxc3",
    "Bc5",
    "Rfe8+",
    "Kf1",
    "Be6",
    "Bxb6",
    "Bxc4+",
    "Kg1",
    "Ne2+",
    "Kf1",
    "Nxd4+",
    "Kg1",
    "Ne2+",
    "Kf1",
    "Nc3+",
    "Kg1",
    "axb6",
    "Qb4",
    "Ra4",
    "Qxb6",
    "Nxd1",
    "h3",
    "Rxa2",
    "Kh2",
    "Nxf2",
    "Re1",
    "Rxe1",
    "Qd8+",
    "Bf8",
    "Nxe1",
    "Bd5",
    "Nf3",
    "Ne4",
    "Qb8",
    "b5",
    "h4",
    "h5",
    "Ne5",
    "Kg7",
    "Kg1",
    "Bc5+",
    "Kf1",
    "Ng3+",
    "Ke1",
    "Bb4+",
    "Kd1",
    "Bb3+",
    "Kc1",
    "Ne2+",
    "Kb1",
    "Nc3+",
    "Kc1",
    "Rc2#",
  ],
  result: "0-1",
  end: "checkmate",
  sources: [
    {
      name: "Wikipedia: Game of the Century (chess)",
      url: "https://en.wikipedia.org/wiki/Game_of_the_Century_(chess)",
    },
    {
      name: "chessgames.com: Donald Byrne vs Robert James Fischer (1956)",
      url: "https://www.chessgames.com/perl/chessgame?gid=1008361",
    },
    {
      name: "Edward Winter: The Byrne v Fischer 'Game of the Century'",
      url: "https://www.chesshistory.com/winter/extra/byrnefischer.html",
    },
    {
      name: "Chess.com: Game of the Century",
      url: "https://www.chess.com/terms/game-of-the-century-chess",
    },
  ],
  people: [
    {
      name: "Bobby Fischer",
      sameAs: "https://en.wikipedia.org/wiki/Bobby_Fischer",
    },
    {
      name: "Donald Byrne",
      sameAs: "https://en.wikipedia.org/wiki/Donald_Byrne",
    },
  ],
  figures: [
    {
      // 11...Na4: the knight offers itself; it hits the c3 knight, which
      // is all that guards e4.
      id: "game-of-the-century-na4",
      ply: 22,
      fen: "r2q1rk1/pp2ppbp/2p2np1/2Q3B1/n2PP1b1/2N2N2/PP3PPP/3RKB1R w K - 7 12",
      marks: [
        { kind: "arrow", from: sq("a4"), to: sq("c3"), color: "red" },
        { kind: "arrow", from: sq("f6"), to: sq("e4"), color: "red" },
        { kind: "ring", at: sqs("c3 e4"), color: "red" },
        { kind: "ring", at: sqs("e1 f1"), color: "blue" },
      ],
    },
    {
      // 17...Be6: the queen on b6 is attacked; Fischer leaves it there and
      // attacks the c4 bishop instead.
      id: "game-of-the-century-be6",
      ply: 34,
      fen: "r3r1k1/pp3pbp/1qp1b1p1/2B5/2BP4/Q1n2N2/P4PPP/3R1K1R w - - 4 18",
      marks: [
        { kind: "arrow", from: sq("c5"), to: sq("b6"), color: "red" },
        { kind: "ring", at: sqs("b6"), color: "red" },
        { kind: "arrow", from: sq("e6"), to: sq("c4"), color: "orange" },
        { kind: "ring", at: sqs("c3 e8"), color: "orange" },
        { kind: "ring", at: sqs("f1"), color: "blue" },
      ],
    },
    {
      // 41...Rc2#: rook, the b3 bishop and the c3 knight (the b4 bishop
      // plays no part: its diagonal to d2 is blocked by the knight); the
      // white queen is far away on b8.
      id: "game-of-the-century-final",
      ply: 82,
      fen: "1Q6/5pk1/2p3p1/1p2N2p/1b5P/1bn5/2r3P1/2K5 w - - 16 42",
      marks: [
        { kind: "ring", at: sqs("c1"), color: "red" },
        { kind: "ring", at: sqs("c2 b3 c3"), color: "orange" },
        { kind: "arrow", from: sq("b3"), to: sq("c2"), color: "blue" },
        { kind: "cross", at: sqs("b1 b2 d1 d2") },
        { kind: "ring", at: sqs("b8"), color: "pencil" },
      ],
    },
  ],
  puzzles: [
    {
      // The end: mate in two (40...Nc3+ 41.Kc1 Rc2#). Note: 41...Ba3# also
      // mates at the last step (see notes.md).
      id: "game-of-the-century-mate",
      ply: 79,
      fen: "1Q6/5pk1/2p3p1/1p2N2p/1b5P/1b6/r3n1P1/1K6 b - - 13 40",
      solution: [cmv("e2c3"), cmv("b1c1"), cmv("a2c2")],
    },
  ],
  places: {
    na4: { figures: ["game-of-the-century-na4"] },
    queen: { figures: ["game-of-the-century-be6"] },
    finish: {
      figures: ["game-of-the-century-final"],
      puzzles: ["game-of-the-century-mate"],
      puzzlesAfter: 1,
    },
  },
};

/**
 * 歌剧院对局 / The Opera Game: Paul Morphy against the Duke of Brunswick
 * and Count Isouard (consulting together), Paris, October or November
 * 1858. Moves as in Wikipedia 「Opera Game」 (after Sergeant, Morphy's Games
 * of Chess) and chessgames.com game 1233404; Edward Winter, 「Morphy v the
 * Duke and Count」 (chesshistory.com) gives the same moves.
 *
 * Everything written here is checked (src/content/__tests__/games.test.ts):
 * the PGN replays with chess.js, `san` is what chess.js writes for it, each
 * FEN is the position after its ply, and the puzzles have one answer.
 * Words: game-opera-game.content.ts (`game-opera-game-page`).
 */
import { cmv, sq, sqs } from "../../coords";
import type { ChessFamousGame } from "../types";

export const OPERA_GAME: ChessFamousGame = {
  slug: "opera-game",
  variant: "chess",
  level: "beginner",
  people: [
    {
      name: "Paul Morphy",
      sameAs: "https://en.wikipedia.org/wiki/Paul_Morphy",
    },
  ],
  cover: "opera-game-final",
  places: {
    middle: { figures: ["opera-game-qb3", "opera-game-castled"] },
    finish: {
      figures: ["opera-game-final"],
      puzzles: ["opera-game-queen", "opera-game-mate"],
      puzzlesAfter: 1,
    },
  },
  pgn: `[Event "Casual game (consultation)"]
[Site "Paris, Théâtre-Italien (Salle Ventadour)"]
[Date "1858.??.??"]
[White "Paul Morphy"]
[Black "Duke Karl of Brunswick and Count Isouard"]
[Result "1-0"]
[ECO "C41"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7
8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7
14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`,
  san: [
    "e4",
    "e5",
    "Nf3",
    "d6",
    "d4",
    "Bg4",
    "dxe5",
    "Bxf3",
    "Qxf3",
    "dxe5",
    "Bc4",
    "Nf6",
    "Qb3",
    "Qe7",
    "Nc3",
    "c6",
    "Bg5",
    "b5",
    "Nxb5",
    "cxb5",
    "Bxb5+",
    "Nbd7",
    "O-O-O",
    "Rd8",
    "Rxd7",
    "Rxd7",
    "Rd1",
    "Qe6",
    "Bxd7+",
    "Nxd7",
    "Qb8+",
    "Nxb8",
    "Rd8#",
  ],
  result: "1-0",
  end: "checkmate",
  sources: [
    {
      name: "Wikipedia: Opera Game",
      url: "https://en.wikipedia.org/wiki/Opera_Game",
    },
    {
      name: "chessgames.com: Paul Morphy vs Duke Karl / Count Isouard (1858)",
      url: "https://www.chessgames.com/perl/chessgame?gid=1233404",
    },
    {
      name: "Edward Winter: Morphy v the Duke and Count (Chess Notes)",
      url: "https://www.chesshistory.com/winter/extra/morphy.html",
    },
  ],
  figures: [
    {
      // 7.Qb3: the queen and the bishop both aim at f7, the queen at b7 too.
      id: "opera-game-qb3",
      ply: 13,
      fen: "rn1qkb1r/ppp2ppp/5n2/4p3/2B1P3/1Q6/PPP2PPP/RNB1K2R b KQkq - 3 7",
      marks: [
        { kind: "arrow", from: sq("b3"), to: sq("f7"), color: "red" },
        { kind: "arrow", from: sq("c4"), to: sq("f7"), color: "red" },
        { kind: "arrow", from: sq("b3"), to: sq("b7"), color: "red" },
        { kind: "ring", at: sqs("f7 b7"), color: "red" },
      ],
    },
    {
      // 12...Rd8: White has castled; both black knights are pinned.
      id: "opera-game-castled",
      ply: 24,
      fen: "3rkb1r/p2nqppp/5n2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR3R w k - 3 13",
      marks: [
        { kind: "arrow", from: sq("b5"), to: sq("e8"), color: "blue" },
        { kind: "arrow", from: sq("g5"), to: sq("e7"), color: "blue" },
        { kind: "ring", at: sqs("d7 f6"), color: "orange" },
      ],
    },
    {
      // 17.Rd8#: the rook checks, the bishop guards d8 and e7.
      id: "opera-game-final",
      ply: 33,
      fen: "1n1Rkb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2K5 b k - 1 17",
      marks: [
        { kind: "ring", at: sqs("d8 g5"), color: "orange" },
        { kind: "arrow", from: sq("g5"), to: sq("d8"), color: "blue" },
        { kind: "ring", at: sqs("e8"), color: "red" },
      ],
    },
  ],
  puzzles: [
    {
      // Find the last move (mate in one).
      id: "opera-game-mate",
      ply: 32,
      fen: "1n2kb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4 w k - 0 17",
      solution: [cmv("d1d8")],
    },
    {
      // Morphy's queen sacrifice: mate in two.
      id: "opera-game-queen",
      ply: 30,
      fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16",
      solution: [cmv("b3b8"), cmv("d7b8"), cmv("d1d8")],
    },
  ],
};

/**
 * 不朽之局 / The Immortal Game: Adolf Anderssen – Lionel Kieseritzky,
 * London 1851, a casual game played while both were in London for the
 * first international tournament. Moves as in Wikipedia 「Immortal Game」
 * and chessgames.com game 1018910 (the same 45 plies); Edward Winter,
 * 「The Immortal Game」 (chesshistory.com), on the date, the venue, the name
 * and the finish.
 *
 * Disputed, and the page says so: the date (La Régence: 21 June 1851; a
 * later source: late May), the venue (often said to be Simpson's Divan;
 * the St George's Chess Club has also been argued), and the end:
 * Kieseritzky's own report in La Régence (July 1851) stops at 20.Ke2,
 * where he resigned. The mate 20...Na6 21.Nxg7+ Kd8 22.Qf6+ Nxf6 23.Be7#
 * is how the game is usually printed; it may not have been played.
 * Some books play 18...Qxa1+ 19.Ke2 Bxg1 20.e5: the same position after
 * move 20.
 *
 * Draft (#13): checked with /tmp/c13/scripts (chess.js); move judgements
 * on the page checked with Stockfish 18 (#15 review).
 * Words: game-immortal-game.content.ts (`game-immortal-game-page`).
 */
import { cmv, sq, sqs } from "../../coords";
import type { ChessFamousGame } from "../types";

export const IMMORTAL_GAME: ChessFamousGame = {
  slug: "immortal-game",
  variant: "chess",
  cover: "immortal-game-bd6",
  level: "harder",
  pgn: `[Event "Casual game"]
[Site "London"]
[Date "1851.??.??"]
[White "Adolf Anderssen"]
[Black "Lionel Kieseritzky"]
[Result "1-0"]
[ECO "C33"]

1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6 7. d3 Nh5 8.
Nh4 Qg5 9. Nf5 c6 10. g4 Nf6 11. Rg1 cxb5 12. h4 Qg6 13. h5 Qg5 14. Qf3 Ng8
15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2 18. Bd6 Bxg1 19. e5 Qxa1+ 20. Ke2 Na6
21. Nxg7+ Kd8 22. Qf6+ Nxf6 23. Be7# 1-0`,
  san: [
    "e4",
    "e5",
    "f4",
    "exf4",
    "Bc4",
    "Qh4+",
    "Kf1",
    "b5",
    "Bxb5",
    "Nf6",
    "Nf3",
    "Qh6",
    "d3",
    "Nh5",
    "Nh4",
    "Qg5",
    "Nf5",
    "c6",
    "g4",
    "Nf6",
    "Rg1",
    "cxb5",
    "h4",
    "Qg6",
    "h5",
    "Qg5",
    "Qf3",
    "Ng8",
    "Bxf4",
    "Qf6",
    "Nc3",
    "Bc5",
    "Nd5",
    "Qxb2",
    "Bd6",
    "Bxg1",
    "e5",
    "Qxa1+",
    "Ke2",
    "Na6",
    "Nxg7+",
    "Kd8",
    "Qf6+",
    "Nxf6",
    "Be7#",
  ],
  result: "1-0",
  end: "checkmate",
  sources: [
    {
      name: "Wikipedia: Immortal Game",
      url: "https://en.wikipedia.org/wiki/Immortal_Game",
    },
    {
      name: "chessgames.com: Adolf Anderssen vs Lionel Kieseritzky (1851)",
      url: "https://www.chessgames.com/perl/chessgame?gid=1018910",
    },
    {
      name: "Edward Winter: The Immortal Game (Anderssen v Kieseritzky)",
      url: "https://www.chesshistory.com/winter/extra/immortal.html",
    },
    {
      name: "Chess.com: The Immortal Game",
      url: "https://www.chess.com/terms/immortal-game-chess",
    },
  ],
  people: [
    {
      name: "Adolf Anderssen",
      sameAs: "https://en.wikipedia.org/wiki/Adolf_Anderssen",
    },
    {
      name: "Lionel Kieseritzky",
      sameAs: "https://en.wikipedia.org/wiki/Lionel_Kieseritzky",
    },
  ],
  figures: [
    {
      // 18.Bd6: both white rooks are attacked (queen → a1, bishop → g1);
      // White lets them go.
      id: "immortal-game-bd6",
      ply: 35,
      fen: "rnb1k1nr/p2p1ppp/3B4/1pbN1N1P/4P1P1/3P1Q2/PqP5/R4KR1 b kq - 1 18",
      marks: [
        { kind: "arrow", from: sq("b2"), to: sq("a1"), color: "red" },
        { kind: "arrow", from: sq("c5"), to: sq("g1"), color: "red" },
        { kind: "ring", at: sqs("a1 g1"), color: "red" },
        { kind: "ring", at: sqs("d6"), color: "orange" },
      ],
    },
    {
      // 20.Ke2: where Kieseritzky's own report ends. White threatens
      // Nxg7+ and Bc7#.
      id: "immortal-game-ke2",
      ply: 39,
      fen: "rnb1k1nr/p2p1ppp/3B4/1p1NPN1P/6P1/3P1Q2/P1P1K3/q5b1 b kq - 1 20",
      marks: [
        { kind: "ring", at: sqs("d5 f5 d6"), color: "orange" },
        { kind: "arrow", from: sq("f5"), to: sq("g7"), color: "red" },
        { kind: "arrow", from: sq("d6"), to: sq("c7"), color: "red" },
        { kind: "ring", at: sqs("a1 g1"), color: "blue" },
      ],
    },
    {
      // 23.Be7#: three minor pieces against a whole army.
      id: "immortal-game-final",
      ply: 45,
      fen: "r1bk3r/p2pBpNp/n4n2/1p1NP2P/6P1/3P4/P1P1K3/q5b1 b - - 1 23",
      marks: [
        { kind: "arrow", from: sq("e7"), to: sq("d8"), color: "red" },
        { kind: "arrow", from: sq("d5"), to: sq("c7"), color: "blue" },
        { kind: "arrow", from: sq("g7"), to: sq("e8"), color: "blue" },
        { kind: "ring", at: sqs("e7 d5 g7"), color: "orange" },
        { kind: "ring", at: sqs("d8"), color: "red" },
      ],
    },
  ],
  puzzles: [
    {
      // The finish after 21.Nxg7+ Kd8: mate in two (22.Qf6+ Nxf6 23.Be7#).
      id: "immortal-game-finish",
      ply: 42,
      fen: "r1bk2nr/p2p1pNp/n2B4/1p1NP2P/6P1/3P1Q2/P1P1K3/q5b1 w - - 1 22",
      solution: [cmv("f3f6"), cmv("g8f6"), cmv("d6e7")],
    },
    {
      // The last move: mate in one.
      id: "immortal-game-mate",
      ply: 44,
      fen: "r1bk3r/p2p1pNp/n2B1n2/1p1NP2P/6P1/3P4/P1P1K3/q5b1 w - - 0 23",
      solution: [cmv("d6e7")],
    },
  ],
  places: {
    sacrifices: { figures: ["immortal-game-bd6"] },
    finish: {
      figures: ["immortal-game-ke2", "immortal-game-final"],
      puzzles: ["immortal-game-finish", "immortal-game-mate"],
      puzzlesAfter: 1,
    },
  },
};

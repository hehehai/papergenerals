/**
 * 爱德华·拉斯克对汤姆斯 / Edward Lasker v George Thomas, City of London
 * Chess Club, 29 October 1912: a casual game with clocks (neither player
 * could be more than five minutes behind the other). 11.Qxh7+!! and the
 * black king is chased from g8 to g1. Edward Lasker (1885–1981) is NOT
 * Emanuel Lasker, the world champion.
 *
 * Moves: Edward Winter, 「Chaos in a Miniature」 (chesshistory.com: the
 * opening order of the earliest sources and of Lasker's own notebook
 * dated 29 October 1912; the mate was 18.Kd2, not 18.O-O-O), Wikipedia
 * 「Edward Lasker」 and chessgames.com game 1259009 — the same 35 plies.
 * Other books give the first nine moves in other orders and sometimes
 * 18.O-O-O#; the page says so.
 *
 * PUZZLE NOTE for the merge: in this game every short finish has two
 * answers (18.Kd2# and 18.O-O-O# both mate; 17.Rh2+ and 17.O-O-O both mate
 * in two), so no position after move 10 has a single answer. The draft
 * puzzle is the last move with BOTH mates accepted (`alsoMates`, a field
 * GamePuzzle does not have yet); see notes.md for the options.
 *
 * Words: game-lasker-thomas.content.ts (`game-lasker-thomas-page`). Draft.
 */
import { cmv, sq, sqs } from "../../coords";
import type { ChessFamousGame } from "../types";

export const LASKER_THOMAS: ChessFamousGame = {
  slug: "lasker-thomas",
  variant: "chess",
  level: "harder",
  people: [
    {
      name: "Edward Lasker",
      sameAs: "https://en.wikipedia.org/wiki/Edward_Lasker",
    },
    {
      name: "George Alan Thomas",
      sameAs: "https://en.wikipedia.org/wiki/Sir_George_Thomas,_7th_Baronet",
    },
  ],
  cover: "lasker-thomas-final",
  places: {
    sacrifice: { figures: ["lasker-thomas-sac"] },
    hunt: { figures: ["lasker-thomas-hunt"] },
    finish: {
      figures: ["lasker-thomas-final"],
      puzzles: ["lasker-thomas-mate"],
      puzzlesAfter: 0,
    },
  },
  pgn: `[Event "Casual game"]
[Site "London, City of London Chess Club"]
[Date "1912.10.29"]
[White "Edward Lasker"]
[Black "George Alan Thomas"]
[Result "1-0"]
[ECO "A40"]

1. d4 e6 2. Nf3 f5 3. Nc3 Nf6 4. Bg5 Be7 5. Bxf6 Bxf6 6. e4 fxe4 7. Nxe4 b6
8. Ne5 O-O 9. Bd3 Bb7 10. Qh5 Qe7 11. Qxh7+ Kxh7 12. Nxf6+ Kh6 13. Neg4+ Kg5
14. h4+ Kf4 15. g3+ Kf3 16. Be2+ Kg2 17. Rh2+ Kg1 18. Kd2# 1-0`,
  san: [
    "d4",
    "e6",
    "Nf3",
    "f5",
    "Nc3",
    "Nf6",
    "Bg5",
    "Be7",
    "Bxf6",
    "Bxf6",
    "e4",
    "fxe4",
    "Nxe4",
    "b6",
    "Ne5",
    "O-O",
    "Bd3",
    "Bb7",
    "Qh5",
    "Qe7",
    "Qxh7+",
    "Kxh7",
    "Nxf6+",
    "Kh6",
    "Neg4+",
    "Kg5",
    "h4+",
    "Kf4",
    "g3+",
    "Kf3",
    "Be2+",
    "Kg2",
    "Rh2+",
    "Kg1",
    "Kd2#",
  ],
  result: "1-0",
  end: "checkmate",
  sources: [
    {
      name: "Edward Winter: Chaos in a Miniature (Lasker v Thomas)",
      url: "https://www.chesshistory.com/winter/extra/laskerthomas.html",
    },
    {
      name: "Wikipedia: Edward Lasker",
      url: "https://en.wikipedia.org/wiki/Edward_Lasker",
    },
    {
      name: "chessgames.com: Edward Lasker vs George Alan Thomas (1912)",
      url: "https://www.chessgames.com/perl/chessgame?gid=1259009",
    },
  ],
  figures: [
    {
      // 10...Qe7: the queen can take on h7; the bishop on d3 hides behind the e4 knight.
      id: "lasker-thomas-sac",
      ply: 20,
      fen: "rn3rk1/pbppq1pp/1p2pb2/4N2Q/3PN3/3B4/PPP2PPP/R3K2R w KQ - 6 11",
      marks: [
        { kind: "arrow", from: sq("h5"), to: sq("h7"), color: "red" },
        { kind: "ring", at: sqs("h7"), color: "red" },
        { kind: "arrow", from: sq("d3"), to: sq("h7"), color: "blue" },
        { kind: "ring", at: sqs("e4"), color: "orange" },
      ],
    },
    {
      // 15...Kf3: the king's road so far, h7 → h6 → g5 → f4 → f3.
      id: "lasker-thomas-hunt",
      ply: 30,
      fen: "rn3r2/pbppq1p1/1p2pN2/8/3P2NP/3B1kP1/PPP2P2/R3K2R w KQ - 1 16",
      marks: [
        { kind: "dots", at: sqs("g8 h7"), color: "pencil" },
        { kind: "arrow", from: sq("h7"), to: sq("h6"), color: "red" },
        { kind: "arrow", from: sq("h6"), to: sq("g5"), color: "red" },
        { kind: "arrow", from: sq("g5"), to: sq("f4"), color: "red" },
        { kind: "arrow", from: sq("f4"), to: sq("f3"), color: "red" },
        { kind: "ring", at: sqs("f3"), color: "red" },
      ],
    },
    {
      // 18.Kd2#: the king steps aside and the a1 rook checks along the first rank.
      id: "lasker-thomas-final",
      ply: 35,
      fen: "rn3r2/pbppq1p1/1p2pN2/8/3P2NP/6P1/PPPKBP1R/R5k1 b - - 6 18",
      marks: [
        { kind: "arrow", from: sq("a1"), to: sq("g1"), color: "red" },
        { kind: "ring", at: sqs("g1"), color: "red" },
        { kind: "ring", at: sqs("h2 e2 g4"), color: "orange" },
        { kind: "ring", at: sqs("d2"), color: "blue" },
      ],
    },
  ],
  puzzles: [
    {
      // The last move: mate in one. TWO answers (18.Kd2#, played, and
      // 18.O-O-O#); needs the "also accept" extension — see notes.md.
      id: "lasker-thomas-mate",
      ply: 34,
      fen: "rn3r2/pbppq1p1/1p2pN2/8/3P2NP/6P1/PPP1BP1R/R3K1k1 w Q - 5 18",
      solution: [cmv("e1d2")],
      // 18.O-O-O# mates too (some books print it; Lasker played Kd2#).
      alsoWins: [cmv("e1c1")],
      // alsoMates: [cmv("e1c1")],
    },
  ],
};

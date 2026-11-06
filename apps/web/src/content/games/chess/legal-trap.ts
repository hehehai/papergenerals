/**
 * 勒加尔陷阱 / Légal's trap: Legall de Kermeur against “Saint Brie”, Paris
 * (Café de la Régence), traditionally dated 1750 — a LEGENDARY game. Legall
 * gave rook odds (no white rook on a1), so the PGN starts from a FEN.
 *
 * Moves: the version most books give, as in Wikipedia 「Légal Trap」
 * (§ Legal versus Saint Brie) and chessgames.com game 1251892 (both with
 * rook odds: chessgames' PGN has FEN …/1NBQKBNR). Edward Winter, C.N. 5720,
 * gives the same moves and quotes the older, different score from George
 * Walker, A Selection of Games at Chess (London, 1835), p. 91 (Game LXXIV:
 * 1.e4 e5 2.Bc4 d6 3.Nf3 Nc6 4.Nc3 Bg4 5.Nxe5 …, opponent “M. de St. B***”).
 * The page says the game is a legend and that the versions differ.
 *
 * NOTE for the merge: this is the only game that does not start from the
 * normal position. parsePgn reads the [SetUp]/[FEN] tags (chess.js), so
 * `fens[0]` is the odds position; the replay, the move list and the
 * “play on against the computer” link must start from it too.
 *
 * Words: game-legal-trap.content.ts (`game-legal-trap-page`). Draft.
 */
import { cmv, sq, sqs } from "../../coords";
import type { ChessFamousGame } from "../types";

export const LEGAL_TRAP: ChessFamousGame = {
  slug: "legal-trap",
  variant: "chess",
  level: "beginner",
  people: [
    {
      name: "François Antoine de Legall de Kermeur",
      sameAs: "https://en.wikipedia.org/wiki/Legall_de_Kermeur",
    },
  ],
  cover: "legal-trap-final",
  start: {
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/1NBQKBNR w Kkq - 0 1",
    figure: "legal-trap-odds",
  },
  places: {
    story: { figures: ["legal-trap-odds"] },
    trap: {
      figures: ["legal-trap-bait"],
      puzzles: ["legal-trap-mate2"],
      puzzlesAfter: 2,
    },
    finish: {
      figures: ["legal-trap-final"],
      puzzles: ["legal-trap-mate1"],
      puzzlesAfter: 0,
    },
  },
  pgn: `[Event "Odds game (rook odds)"]
[Site "Paris, Café de la Régence"]
[Date "1750.??.??"]
[White "Legall de Kermeur"]
[Black "Saint Brie"]
[Result "1-0"]
[ECO "C41"]
[SetUp "1"]
[FEN "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/1NBQKBNR w Kkq - 0 1"]

1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0`,
  san: [
    "e4",
    "e5",
    "Nf3",
    "d6",
    "Bc4",
    "Bg4",
    "Nc3",
    "g6",
    "Nxe5",
    "Bxd1",
    "Bxf7+",
    "Ke7",
    "Nd5#",
  ],
  result: "1-0",
  end: "checkmate",
  sources: [
    {
      name: "Wikipedia: Légal Trap (Legal versus Saint Brie)",
      url: "https://en.wikipedia.org/wiki/L%C3%A9gal_Trap",
    },
    {
      name: "chessgames.com: Kermur Sire De Legal vs Saint Brie (1750)",
      url: "https://www.chessgames.com/perl/chessgame?gid=1251892",
    },
    {
      name: "Edward Winter: Chess Notes 5720 (Legall game)",
      url: "https://www.chesshistory.com/winter/winter49.html#CN_5720",
    },
    {
      name: "George Walker, A Selection of Games at Chess (1835), p. 91 (Internet Archive)",
      url: "https://archive.org/details/bub_gb_5SUMAAAAYAAJ",
    },
  ],
  figures: [
    {
      // The start: Legall plays without his a1 rook (rook odds).
      id: "legal-trap-odds",
      ply: 0,
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/1NBQKBNR w Kkq - 0 1",
      marks: [{ kind: "cross", at: sqs("a1") }],
    },
    {
      // 5.Nxe5: the queen is left hanging; the bishop and two knights aim at f7 and d5.
      id: "legal-trap-bait",
      ply: 9,
      fen: "rn1qkbnr/ppp2p1p/3p2p1/4N3/2B1P1b1/2N5/PPPP1PPP/2BQK2R b Kkq - 0 5",
      marks: [
        { kind: "arrow", from: sq("g4"), to: sq("d1"), color: "red" },
        { kind: "ring", at: sqs("d1"), color: "red" },
        { kind: "arrow", from: sq("c4"), to: sq("f7"), color: "blue" },
        {
          kind: "arrow",
          from: sq("c3"),
          to: sq("d5"),
          color: "blue",
          via: sq("d3"),
        },
        { kind: "ring", at: sqs("c4 c3 e5"), color: "orange" },
      ],
    },
    {
      // 7.Nd5#: three minor pieces mate; the king's own pieces block d8 and f8.
      id: "legal-trap-final",
      ply: 13,
      fen: "rn1q1bnr/ppp1kB1p/3p2p1/3NN3/4P3/8/PPPP1PPP/2BbK2R b K - 2 7",
      marks: [
        { kind: "ring", at: sqs("f7 d5 e5"), color: "orange" },
        { kind: "ring", at: sqs("e7"), color: "red" },
        { kind: "ring", at: sqs("d8 f8 d6"), color: "blue" },
      ],
    },
  ],
  puzzles: [
    {
      // Black has just taken the queen: mate in two (6.Bxf7+ Ke7 7.Nd5#).
      id: "legal-trap-mate2",
      ply: 10,
      fen: "rn1qkbnr/ppp2p1p/3p2p1/4N3/2B1P3/2N5/PPPP1PPP/2BbK2R w Kkq - 0 6",
      solution: [cmv("c4f7"), cmv("e8e7"), cmv("c3d5")],
    },
    {
      // The last move: mate in one.
      id: "legal-trap-mate1",
      ply: 12,
      fen: "rn1q1bnr/ppp1kB1p/3p2p1/4N3/4P3/2N5/PPPP1PPP/2BbK2R w K - 1 7",
      solution: [cmv("c3d5")],
    },
  ],
};

/**
 * 雷蒂对塔塔科维 / Réti v Tartakower, Vienna 1910: a casual game, but
 * played seriously (clock at 15 moves an hour, a stake of 10 crowns —
 * Georg Marco in the Neues Wiener Tagblatt, 1 April 1910, as quoted by
 * Edward Winter). Caro-Kann Defence; 9.Qd8+!! and a double check.
 *
 * Moves: Wikipedia 「Double check」 (§ Game examples, through 10.Bg5++ and
 * both mates), chessgames.com game 1250654 and Edward Winter's feature
 * article 「Réti v Tartakower, Vienna, 1910」 — the same 21 plies. The
 * earliest printings (Marco 1910; Bachmann's Schachjahrbuch 1910) end
 * with 10.Bg5+ and Black resigning; Tartakower himself later gave
 * 10...Kc7 11.Bd8 mate (A Breviary of Chess), which is the score used
 * everywhere today. The page says so.
 *
 * Words: game-reti-tartakower.content.ts (`game-reti-tartakower-page`). Draft.
 */
import { cmv, sq, sqs } from "../../coords";
import type { ChessFamousGame } from "../types";

export const RETI_TARTAKOWER: ChessFamousGame = {
  slug: "reti-tartakower",
  variant: "chess",
  level: "beginner",
  people: [
    {
      name: "Richard Réti",
      sameAs: "https://en.wikipedia.org/wiki/Richard_R%C3%A9ti",
    },
    {
      name: "Savielly Tartakower",
      sameAs: "https://en.wikipedia.org/wiki/Savielly_Tartakower",
    },
  ],
  cover: "reti-tartakower-final",
  places: {
    middle: {
      figures: ["reti-tartakower-castled"],
      puzzles: ["reti-tartakower-queen"],
      puzzlesAfter: 4,
    },
    finish: {
      figures: ["reti-tartakower-double", "reti-tartakower-final"],
      puzzles: ["reti-tartakower-double-check"],
      puzzlesAfter: 1,
    },
  },
  pgn: `[Event "Casual game"]
[Site "Vienna"]
[Date "1910.??.??"]
[White "Richard Réti"]
[Black "Savielly Tartakower"]
[Result "1-0"]
[ECO "B15"]

1. e4 c6 2. d4 d5 3. Nc3 dxe4 4. Nxe4 Nf6 5. Qd3 e5 6. dxe5 Qa5+ 7. Bd2 Qxe5
8. O-O-O Nxe4 9. Qd8+ Kxd8 10. Bg5+ Kc7 11. Bd8# 1-0`,
  san: [
    "e4",
    "c6",
    "d4",
    "d5",
    "Nc3",
    "dxe4",
    "Nxe4",
    "Nf6",
    "Qd3",
    "e5",
    "dxe5",
    "Qa5+",
    "Bd2",
    "Qxe5",
    "O-O-O",
    "Nxe4",
    "Qd8+",
    "Kxd8",
    "Bg5+",
    "Kc7",
    "Bd8#",
  ],
  result: "1-0",
  end: "checkmate",
  sources: [
    {
      name: "Wikipedia: Double check (Réti–Tartakower, Vienna 1910)",
      url: "https://en.wikipedia.org/wiki/Double_check",
    },
    {
      name: "chessgames.com: Richard Reti vs Savielly Tartakower (1910)",
      url: "https://www.chessgames.com/perl/chessgame?gid=1250654",
    },
    {
      name: "Edward Winter: Réti v Tartakower, Vienna, 1910",
      url: "https://www.chesshistory.com/winter/extra/retitartakower.html",
    },
  ],
  figures: [
    {
      // 8.O-O-O: rook, bishop and queen all stand on the d-file.
      id: "reti-tartakower-castled",
      ply: 15,
      fen: "rnb1kb1r/pp3ppp/2p2n2/4q3/4N3/3Q4/PPPB1PPP/2KR1BNR b kq - 1 8",
      marks: [
        { kind: "ring", at: sqs("d1 d2 d3"), color: "orange" },
        { kind: "arrow", from: sq("d3"), to: sq("d8"), color: "red" },
        { kind: "ring", at: sqs("e4"), color: "blue" },
      ],
    },
    {
      // 10.Bg5++: the bishop and the rook behind it both give check.
      id: "reti-tartakower-double",
      ply: 19,
      fen: "rnbk1b1r/pp3ppp/2p5/4q1B1/4n3/8/PPP2PPP/2KR1BNR b - - 1 10",
      marks: [
        { kind: "arrow", from: sq("g5"), to: sq("d8"), color: "red" },
        { kind: "arrow", from: sq("d1"), to: sq("d8"), color: "red" },
        { kind: "ring", at: sqs("d8"), color: "red" },
      ],
    },
    {
      // 11.Bd8#: the bishop mates, the rook guards it, four black pieces block the king.
      id: "reti-tartakower-final",
      ply: 21,
      fen: "rnbB1b1r/ppk2ppp/2p5/4q3/4n3/8/PPP2PPP/2KR1BNR b - - 3 11",
      marks: [
        { kind: "ring", at: sqs("d8 d1"), color: "orange" },
        { kind: "arrow", from: sq("d1"), to: sq("d8"), color: "blue" },
        { kind: "ring", at: sqs("b8 b7 c8 c6"), color: "blue" },
        { kind: "ring", at: sqs("c7"), color: "red" },
      ],
    },
  ],
  puzzles: [
    {
      // Réti's queen sacrifice: mate in three (9.Qd8+ Kxd8 10.Bg5+ Kc7 11.Bd8#).
      id: "reti-tartakower-queen",
      ply: 16,
      fen: "rnb1kb1r/pp3ppp/2p5/4q3/4n3/3Q4/PPPB1PPP/2KR1BNR w kq - 0 9",
      solution: [
        cmv("d3d8"),
        cmv("e8d8"),
        cmv("d2g5"),
        cmv("d8c7"),
        cmv("g5d8"),
      ],
    },
    {
      // After 9...Kxd8: mate in two with a double check.
      id: "reti-tartakower-double-check",
      ply: 18,
      fen: "rnbk1b1r/pp3ppp/2p5/4q3/4n3/8/PPPB1PPP/2KR1BNR w - - 0 10",
      solution: [cmv("d2g5"), cmv("d8c7"), cmv("g5d8")],
    },
  ],
};

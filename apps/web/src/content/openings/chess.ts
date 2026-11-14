/**
 * /openings/chess 国际象棋开局入门 (docs/内容页开发.md): the Italian Game
 * main line the page recommends, the Fried Liver line it warns about, a
 * too-early queen, and the pictures along them. Moves in UCI with the SAN
 * the page shows (tests: chess.js writes the same SAN, every picture is
 * the position after its ply). Every 「好 / 不好」 on the page was checked
 * with Stockfish move by move: project threads/34-files/engine/.
 * Words: openings-chess.content.ts.
 */
import type { BoardMark } from "@/game/board-scene";
import { cmv, sq, sqs } from "../coords";
import type { Figure } from "../types";

export interface OpeningLine {
  id: "italian" | "fried-liver" | "early-queen";
  /** From the starting position. */
  uci: string;
  /** What the page shows for each ply (chess.js SAN). */
  san: string[];
}

const line = (
  id: OpeningLine["id"],
  uci: string,
  san: string
): OpeningLine => ({ id, uci, san: san.split(" ") });

/** The Italian Game, Giuoco Piano with c3 and d3: ten moves for White. */
export const ITALIAN_LINE = line(
  "italian",
  "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 e1g1 e8g8 f1e1 a7a6 c4b3 c5a7 h2h3 h7h6 b1d2",
  "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 h3 h6 Nbd2"
);

/** The Two Knights with 4.Ng5 and 5...Nxd5?, then the Fried Liver 6.Nxf7. */
export const FRIED_LIVER_LINE = line(
  "fried-liver",
  "e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 f3g5 d7d5 e4d5 f6d5 g5f7 e8f7 d1f3 f7e6 b1c3",
  "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Nxd5 Nxf7 Kxf7 Qf3+ Ke6 Nc3"
);

/** Bringing the queen out early (the scholar's mate try) and how Black meets it. */
export const EARLY_QUEEN_LINE = line(
  "early-queen",
  "e2e4 e7e5 d1h5 b8c6 f1c4 g7g6 h5f3 g8f6",
  "e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6"
);

export const OPENING_LINES = [ITALIAN_LINE, FRIED_LIVER_LINE, EARLY_QUEEN_LINE];

/** A line's moves for the replay board. */
export const lineMoves = (l: OpeningLine) => l.uci.split(" ").map(cmv);

const arrow = (
  from: string,
  to: string,
  color: "orange" | "blue" | "red" | "green" = "orange"
): BoardMark => ({ kind: "arrow", from: sq(from), to: sq(to), color });
const ring = (
  at: string,
  color: "orange" | "blue" | "red" | "green" = "red"
): BoardMark => ({ kind: "ring", at: sqs(at), color });

/** A picture on a line: the position after `ply` plies of `line`. */
export interface OpeningFigure extends Figure {
  line: OpeningLine["id"];
  ply: number;
}

export const OPENING_FIGURES: OpeningFigure[] = [
  {
    // The four centre squares.
    id: "opening-center",
    variant: "chess",
    line: "italian",
    ply: 0,
    fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    marks: [
      { kind: "zone", from: sq("d4"), to: sq("e5"), color: "green" },
      arrow("e2", "e4"),
      arrow("d2", "d4"),
    ],
  },
  {
    // 2.Nf3 attacks e5, 2...Nc6 guards it.
    id: "opening-black-e5",
    variant: "chess",
    line: "italian",
    ply: 4,
    fen: "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3",
    marks: [arrow("f3", "e5"), arrow("c6", "e5", "blue")],
  },
  {
    // 3.Bc4 Bc5: both bishops aim at the weak f-pawn.
    id: "opening-italian",
    variant: "chess",
    line: "italian",
    ply: 6,
    fen: "r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    marks: [arrow("c4", "f7"), arrow("c5", "f2", "blue"), ring("f7 f2")],
  },
  {
    // After 6...O-O: both kings castled, the minor pieces out.
    id: "opening-castled",
    variant: "chess",
    line: "italian",
    ply: 12,
    fen: "r1bq1rk1/ppp2ppp/2np1n2/2b1p3/2B1P3/2PP1N2/PP3PPP/RNBQ1RK1 w - - 2 7",
    marks: [ring("g1 g8", "green")],
  },
  {
    // 3...g6: the pawn chases the queen away and f7 stays guarded.
    id: "opening-early-queen",
    variant: "chess",
    line: "early-queen",
    ply: 6,
    fen: "r1bqkbnr/pppp1p1p/2n3p1/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4",
    lastMove: { from: sq("g7"), to: sq("g6") },
    marks: [arrow("g6", "h5", "red"), ring("f7", "blue")],
  },
  {
    // 4.Ng5: knight and bishop both hit f7.
    id: "opening-two-knights",
    variant: "chess",
    line: "fried-liver",
    ply: 7,
    fen: "r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4",
    lastMove: { from: sq("f3"), to: sq("g5") },
    marks: [arrow("g5", "f7"), arrow("c4", "f7"), ring("f7")],
  },
  {
    // 6.Nxf7: the knight takes f7 and attacks the queen and the rook.
    id: "opening-fried-liver",
    variant: "chess",
    line: "fried-liver",
    ply: 11,
    fen: "r1bqkb1r/ppp2Npp/2n5/3np3/2B5/8/PPPP1PPP/RNBQK2R b KQkq - 0 6",
    lastMove: { from: sq("g5"), to: sq("f7") },
    marks: [arrow("f7", "d8"), arrow("f7", "h8"), ring("d8 h8")],
  },
];

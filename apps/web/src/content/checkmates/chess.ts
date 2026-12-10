/**
 * 国际象棋基本杀法 (/checkmates/chess): ten patterns, in the order a child
 * meets them (one big piece and the king first, then teamwork, then the
 * named tricks). Each has a 「试一试」 puzzle (White to move and mate in
 * one, exactly one answer: tests) and a picture of the pattern itself —
 * the puzzle's final position mirrored left ↔ right (files a ↔ h), so the
 * picture shows the idea without giving the puzzle away. Plus the
 * checkmate-or-stalemate section: two pictures and a puzzle where one move
 * mates and many stalemate. Words: checkmates-chess.content.ts
 * (`checkmates-chess-page`).
 *
 * Names and definitions follow en.wikipedia 「Checkmate pattern」,
 * 「Smothered mate」, 「Boden's Mate」 and 「Légal Trap」.
 */
import type { Move, Square } from "@papergenerals/game";
import type { BoardMark } from "@/game/board-scene";
import { cmv, sqs } from "../coords";
import type { Figure, Puzzle } from "../types";

export interface ChessMatePattern {
  /** Anchor on the page (#back-rank-mate) and picture names. */
  id: string;
  /** White to move: the one move that mates. */
  fen: string;
  solution: Move;
  /** The answer as the page writes it (tests: chess.js writes the same). */
  san: string;
  /** The position after the mate (written out; tests check it is the move's). */
  mated: string;
  /** Marks on the mated position (puzzle side; mirrored for the picture). */
  marks: BoardMark[];
}

/** Attackers ringed orange, the defender's own blockers blue. */
const ring = (at: string, color: "orange" | "blue" = "orange"): BoardMark => ({
  kind: "ring",
  at: sqs(at),
  color,
});
/** Squares the king can't escape to. */
const cross = (at: string): BoardMark => ({ kind: "cross", at: sqs(at) });

export const CHESS_MATES: ChessMatePattern[] = [
  {
    id: "queen-kiss-mate",
    fen: "3k1r2/8/3K4/8/6Q1/8/8/8 w - - 0 1",
    solution: cmv("g4d7"),
    san: "Qd7#",
    mated: "3k1r2/3Q4/3K4/8/8/8/8/8 b - - 1 1",
    marks: [ring("d7 d6"), cross("c8 e8 c7 e7")],
  },
  {
    id: "back-rank-mate",
    fen: "6k1/5ppp/8/8/8/8/2r2PPP/3R2K1 w - - 0 1",
    solution: cmv("d1d8"),
    san: "Rd8#",
    mated: "3R2k1/5ppp/8/8/8/8/2r2PPP/6K1 b - - 1 1",
    marks: [ring("d8"), ring("f7 g7 h7", "blue"), cross("f8 h8")],
  },
  {
    id: "ladder-mate",
    fen: "4k3/R7/8/8/8/8/8/6KR w - - 0 1",
    solution: cmv("h1h8"),
    san: "Rh8#",
    mated: "4k2R/R7/8/8/8/8/8/6K1 b - - 1 1",
    marks: [ring("h8 a7"), cross("d8 f8 d7 e7 f7")],
  },
  {
    id: "king-and-rook-mate",
    fen: "4k3/8/4K3/8/8/8/8/R7 w - - 0 1",
    solution: cmv("a1a8"),
    san: "Ra8#",
    mated: "R3k3/8/4K3/8/8/8/8/8 b - - 1 1",
    marks: [ring("a8 e6"), cross("d8 f8 d7 e7 f7")],
  },
  {
    id: "smothered-mate",
    fen: "6rk/6pp/8/6N1/8/8/6PP/6K1 w - - 0 1",
    solution: cmv("g5f7"),
    san: "Nf7#",
    mated: "6rk/5Npp/8/8/8/8/6PP/6K1 b - - 1 1",
    marks: [ring("f7"), ring("g8 g7 h7", "blue")],
  },
  {
    id: "arabian-mate",
    fen: "7k/1R6/p4N2/8/8/8/6PP/6K1 w - - 0 1",
    solution: cmv("b7h7"),
    san: "Rh7#",
    mated: "7k/7R/p4N2/8/8/8/6PP/6K1 b - - 1 1",
    marks: [ring("h7 f6"), cross("g8 g7")],
  },
  {
    id: "anastasias-mate",
    fen: "8/4N1pk/8/8/8/3R4/6PP/6K1 w - - 0 1",
    solution: cmv("d3h3"),
    san: "Rh3#",
    mated: "8/4N1pk/8/8/8/7R/6PP/6K1 b - - 1 1",
    marks: [ring("h3 e7"), ring("g7", "blue"), cross("g8 h8 g6 h6")],
  },
  {
    id: "opera-mate",
    fen: "4kb1r/5ppp/8/6B1/8/8/5PPP/3R2K1 w - - 0 1",
    solution: cmv("d1d8"),
    san: "Rd8#",
    mated: "3Rkb1r/5ppp/8/6B1/8/8/5PPP/6K1 b - - 1 1",
    marks: [ring("d8 g5"), ring("f8 f7", "blue"), cross("d7 e7")],
  },
  {
    id: "bodens-mate",
    fen: "2kr4/p2n4/2p5/8/5B2/3B4/5PPP/6K1 w - - 0 1",
    solution: cmv("d3a6"),
    san: "Ba6#",
    mated: "2kr4/p2n4/B1p5/8/5B2/8/5PPP/6K1 b - - 1 1",
    marks: [ring("a6 f4"), ring("d8 d7", "blue"), cross("b8 b7 c7")],
  },
  {
    // The position of Légal's trap after 1.e4 e5 2.Nf3 d6 3.Bc4 Bg4 4.Nc3
    // g6 5.Nxe5 Bxd1 6.Bxf7+ Ke7 (both rooks on the board).
    id: "legals-mate",
    fen: "rn1q1bnr/ppp1kB1p/3p2p1/4N3/4P3/2N5/PPPP1PPP/R1BbK2R w KQ - 1 7",
    solution: cmv("c3d5"),
    san: "Nd5#",
    mated: "rn1q1bnr/ppp1kB1p/3p2p1/3NN3/4P3/8/PPPP1PPP/R1BbK2R b KQ - 2 7",
    marks: [ring("d5 e5 f7"), ring("d8 f8 d6", "blue"), cross("d7 e6 f6 e8")],
  },
];

/** Checkmate or stalemate (#stalemate): the two pictures and the puzzle. */
export const STALEMATE_FIGURES: Figure[] = [
  {
    id: "checkmate-vs-stalemate-mate",
    variant: "chess",
    fen: "7k/6Q1/6K1/8/8/8/8/8 b - - 0 1",
    marks: [ring("g7 g6"), cross("g8 h7")],
  },
  {
    id: "checkmate-vs-stalemate-stalemate",
    variant: "chess",
    fen: "7k/8/6Q1/8/8/8/8/6K1 b - - 0 1",
    marks: [ring("g6"), cross("g8 g7 h7")],
  },
];

/** White to move: one move mates; seven stalemate (tests: at least five). */
export const STALEMATE_PUZZLE: Puzzle & { san: string } = {
  id: "checkmate-not-stalemate",
  variant: "chess",
  fen: "8/8/8/8/8/5K2/5Q2/7k w - - 0 1",
  solution: [cmv("f2g2")],
  san: "Qg2#",
};

const mirrorSquare = ([x, y]: Square): Square => [7 - x, y];

function mirrorMark(mark: BoardMark): BoardMark {
  switch (mark.kind) {
    case "arrow":
      return {
        ...mark,
        from: mirrorSquare(mark.from),
        to: mirrorSquare(mark.to),
        ...(mark.via && { via: mirrorSquare(mark.via) }),
      };
    case "zone":
      return {
        ...mark,
        from: mirrorSquare(mark.from),
        to: mirrorSquare(mark.to),
      };
    default:
      return { ...mark, at: mark.at.map(mirrorSquare) };
  }
}

/**
 * A chess FEN seen in a mirror (files a ↔ h). Castling and en passant are
 * dropped (a picture: nobody castles from it).
 */
export function mirrorChessFen(fen: string): string {
  const [placement = "", turn = "w", , , half = "0", full = "1"] = fen
    .trim()
    .split(/\s+/);
  const expand = (row: string) => row.replace(/\d/g, (n) => ".".repeat(+n));
  const pack = (row: string) =>
    row.replace(/\.+/g, (dots) => String(dots.length));
  return `${placement
    .split("/")
    .map((row) => pack([...expand(row)].reverse().join("")))
    .join("/")} ${turn} - - ${half} ${full}`;
}

/** The puzzle of a pattern. */
export const chessMatePuzzle = (m: ChessMatePattern): Puzzle => ({
  id: `${m.id}-try`,
  variant: "chess",
  fen: m.fen,
  solution: [m.solution],
});

/** The picture of the puzzle's starting position. */
export const chessPuzzleFigure = (m: ChessMatePattern): Figure => ({
  id: `${m.id}-try`,
  variant: "chess",
  fen: m.fen,
});

/** The picture of the pattern: the mate, mirrored, with its marks. */
export const chessPatternFigure = (m: ChessMatePattern): Figure => ({
  id: m.id,
  variant: "chess",
  fen: mirrorChessFen(m.mated),
  marks: m.marks.map(mirrorMark),
  lastMove: {
    from: mirrorSquare(m.solution.from!),
    to: mirrorSquare(m.solution.to),
  },
});

/** Every diagram of the page. */
export const CHESS_MATE_FIGURES: Figure[] = [
  ...CHESS_MATES.flatMap((m) => [chessPatternFigure(m), chessPuzzleFigure(m)]),
  ...STALEMATE_FIGURES,
  {
    id: STALEMATE_PUZZLE.id,
    variant: "chess",
    fen: STALEMATE_PUZZLE.fen,
  },
];

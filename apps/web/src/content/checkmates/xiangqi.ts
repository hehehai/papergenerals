/**
 * 象棋基本杀法 (/checkmates/xiangqi): ten patterns. Each has a 「试一试」
 * puzzle (red to move and mate in one, exactly one answer: tests) and a
 * picture of the pattern itself — the puzzle's final position mirrored
 * left ↔ right, so the picture shows the idea without giving the puzzle
 * away. Words: checkmates-xiangqi.content.ts (`checkmates-xiangqi`).
 *
 * Definitions follow zh.wikipedia 「中國象棋術語」 and the pattern pages of
 * xiangqi.com (see docs/内容页开发.md for the sources).
 */
import {
  applyMove,
  boardFromFen,
  type Move,
  positionKey,
  type Square,
} from "@papergenerals/game";
import type { BoardMark } from "@/game/board-scene";
import { pts, xmv } from "../coords";
import type { Figure, Puzzle } from "../types";

export interface MatePattern {
  /** Anchor on the page (#ma-hou-pao) and picture names. */
  id: string;
  /** Red to move: the one move that mates. */
  fen: string;
  solution: Move;
  /** Marks on the mated position (puzzle side; mirrored for the picture). */
  marks: BoardMark[];
}

/** Attackers ringed orange, the squares the king can't go to crossed. */
const ring = (at: string, color: "orange" | "blue" = "orange"): BoardMark => ({
  kind: "ring",
  at: pts(at),
  color,
});
const cross = (at: string): BoardMark => ({ kind: "cross", at: pts(at) });

export const XIANGQI_MATES: MatePattern[] = [
  {
    id: "ma-hou-pao",
    fen: "2bk1a3/9/9/p5p2/2N6/9/9/9/3C5/5K3 w",
    solution: xmv("c5d7"),
    marks: [ring("d7 d1"), cross("e9 d8")],
  },
  {
    id: "zhong-pao",
    fen: "2bakab2/9/9/4C4/9/p1p6/1C7/9/9/3K5 w",
    solution: xmv("b3e3"),
    marks: [ring("e6 e3"), cross("e8")],
  },
  {
    id: "men-gong",
    fen: "3akr3/4a4/9/2p3p2/9/C8/9/9/9/4K4 w",
    solution: xmv("a4a9"),
    marks: [ring("a9"), ring("d9 e8 f9", "blue")],
  },
  {
    id: "tie-men-shuan",
    fen: "2bak4/4a4/4b4/4C4/9/p1p6/9/5R3/9/3A1K3 w",
    solution: xmv("f2f9"),
    marks: [ring("f9 e6 f0"), ring("e8 e7", "blue")],
  },
  {
    id: "wo-cao-ma",
    fen: "3ak1b2/4a4/9/p1p4N1/9/5R3/9/9/4A4/4KA3 w",
    solution: xmv("h6g8"),
    marks: [ring("g8 f4"), cross("f9")],
  },
  {
    id: "bai-lian-jiang",
    fen: "5k3/9/9/p1p6/9/9/R8/9/9/4K4 w",
    solution: xmv("a3f3"),
    marks: [ring("f3 e0"), cross("e9 f8")],
  },
  {
    id: "shuang-che-cuo",
    fen: "4k4/R8/9/2p6/9/9/9/9/8R/3K5 w",
    solution: xmv("i1i9"),
    marks: [ring("i9 a8"), cross("d9 e8 f9")],
  },
  {
    id: "da-dao-wan-xin",
    fen: "2b1k1P2/R3a4/4b4/4C4/9/p1p6/9/9/9/3K5 w",
    solution: xmv("a8e8"),
    marks: [ring("e8 e6 g9"), cross("d9 f9")],
  },
  {
    id: "tian-di-pao",
    fen: "2b1k4/1P2a4/4b4/6p1p/4C4/9/C8/5R3/9/3K5 w",
    solution: xmv("a3a9"),
    marks: [ring("a9 e5 f2"), cross("d9 f9")],
  },
  {
    id: "ba-jiao-ma",
    fen: "3k1a3/9/5N3/p1p6/9/9/9/8R/9/4K4 w",
    solution: xmv("i2d2"),
    marks: [ring("f7 d2"), cross("d8 e9")],
  },
];

const mirrorSquare = ([x, y]: Square): Square => [8 - x, y];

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

/** A xiangqi FEN seen in a mirror (files a ↔ i). */
export function mirrorXiangqiFen(fen: string): string {
  const [placement = "", turn = "w"] = fen.trim().split(/\s+/);
  const expand = (row: string) => row.replace(/\d/g, (n) => ".".repeat(+n));
  const pack = (row: string) =>
    row.replace(/\.+/g, (dots) => String(dots.length));
  return `${placement
    .split("/")
    .map((row) => pack([...expand(row)].reverse().join("")))
    .join("/")} ${turn}`;
}

/** The puzzle of a pattern (its picture before the mate is `puzzleFigure`). */
export const matePuzzle = (m: MatePattern): Puzzle => ({
  id: `${m.id}-try`,
  variant: "xiangqi",
  fen: m.fen,
  solution: [m.solution],
});

/** The picture of the puzzle's starting position. */
export const puzzleFigure = (m: MatePattern): Figure => ({
  id: `${m.id}-try`,
  variant: "xiangqi",
  fen: m.fen,
});

/** The picture of the pattern: the mate, mirrored, with its marks. */
export function patternFigure(m: MatePattern): Figure {
  const { board, turn } = boardFromFen(m.fen);
  const after = applyMove(board, m.solution).board;
  const mated = positionKey(after, turn === "r" ? "b" : "r");
  return {
    id: m.id,
    variant: "xiangqi",
    fen: mirrorXiangqiFen(mated),
    marks: m.marks.map(mirrorMark),
    lastMove: {
      from: mirrorSquare(m.solution.from!),
      to: mirrorSquare(m.solution.to),
    },
  };
}

/**
 * 学者杀法 / Scholar's Mate (/checkmates/chess/scholars-mate): the quick
 * mates (Scholar's, Fool's, a three-move mate) as replays, and two
 * 「试一试」防守 puzzles where every legal move of the defender is sorted
 * into groups that hold or fail (tests: every legal move in exactly one
 * group, the bad groups' replies legal, the mates real).
 *
 * Which defences hold was decided by Stockfish 19 (every legal move,
 * multipv 40, 60 s each; the record is in the project's
 * threads/33-files/engine/scholars.txt), not by our engine: a move is
 * "good" when it loses nothing and Stockfish still scores the position
 * about level for the defender (no worse than −0.6 pawns). Words:
 * checkmates-scholars-mate.content.ts (`checkmates-scholars-mate-page`),
 * which says why for each group (`groups.<key>`).
 */
import type { Move } from "@papergenerals/game";
import type { BoardMark } from "@/game/board-scene";
import { cmv, sqs } from "../coords";
import type { Figure } from "../types";

export const CHESS_START_FEN =
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

/** A quick mate from the start: its moves (tests replay them to mate). */
export interface QuickMate {
  id: string;
  pgn: string;
  /** SAN as chess.js writes it (tests). */
  san: string[];
  /** The picture of the final position. */
  figure: Figure;
}

const ring = (at: string, color: "orange" | "blue" = "orange"): BoardMark => ({
  kind: "ring",
  at: sqs(at),
  color,
});
const cross = (at: string): BoardMark => ({ kind: "cross", at: sqs(at) });

const pgn = (moves: string) => `[Event "?"]
[Site "?"]
[Date "????.??.??"]
[White "?"]
[Black "?"]
[Result "${moves.endsWith("#") && moves.split(/\s+/).length % 2 === 0 ? "0-1" : "1-0"}"]

${moves
  .split(/\s+/)
  .map((m, i) => (i % 2 === 0 ? `${i / 2 + 1}. ${m}` : m))
  .join(" ")}`;

export const QUICK_MATES: Record<"scholars" | "fools" | "three", QuickMate> = {
  scholars: {
    id: "scholars-mate",
    pgn: pgn("e4 e5 Bc4 Nc6 Qh5 Nf6 Qxf7#"),
    san: ["e4", "e5", "Bc4", "Nc6", "Qh5", "Nf6", "Qxf7#"],
    figure: {
      id: "scholars-mate-final",
      variant: "chess",
      fen: "r1bqkb1r/pppp1Qpp/2n2n2/4p3/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 4",
      marks: [ring("f7 c4"), ring("d8 f8 d7", "blue"), cross("e7")],
      lastMove: cmv("h5f7"),
    },
  },
  fools: {
    id: "fools-mate",
    pgn: pgn("f3 e5 g4 Qh4#"),
    san: ["f3", "e5", "g4", "Qh4#"],
    figure: {
      id: "fools-mate-final",
      variant: "chess",
      fen: "rnb1kbnr/pppp1ppp/8/4p3/6Pq/5P2/PPPPP2P/RNBQKBNR w KQkq - 1 3",
      marks: [ring("h4"), ring("d1 f1 d2 e2", "blue"), cross("f2")],
      lastMove: cmv("d8h4"),
    },
  },
  three: {
    id: "three-move-mate",
    pgn: pgn("e4 g5 d4 f6 Qh5#"),
    san: ["e4", "g5", "d4", "f6", "Qh5#"],
    figure: {
      id: "three-move-mate-final",
      variant: "chess",
      fen: "rnbqkbnr/ppppp2p/5p2/6pQ/3PP3/8/PPP2PPP/RNB1KBNR b KQkq - 1 3",
      marks: [ring("h5"), ring("f8 d8", "blue"), cross("f7")],
      lastMove: cmv("d1h5"),
    },
  },
};

/** A group of the defender's moves and the reply that punishes the bad ones. */
export interface DefendGroupData {
  /** Its words: `groups.<key>` in the dictionary. */
  key: string;
  good: boolean;
  /** UCI moves. */
  moves: string[];
  reply?: string;
  /** The reply mates (tests). */
  replyMates?: boolean;
}

export interface DefendPuzzle {
  id: string;
  /** The moves from the start (UCI), and the position they reach (tests). */
  line: string[];
  fen: string;
  /** Stockfish's choice: 「看答案」 plays it. */
  best: string;
  bestSan: string;
  groups: DefendGroupData[];
}

/** Every other legal move: the queen takes on f7 and mates. */
export const DEFEND_PUZZLES: DefendPuzzle[] = [
  {
    // 1.e4 e5 2.Bc4 Nc6 3.Qh5: Qxf7# is threatened.
    id: "scholars-defend-qh5",
    line: ["e2e4", "e7e5", "f1c4", "b8c6", "d1h5"],
    fen: "r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
    best: "g7g6",
    bestSan: "3...g6",
    groups: [
      { key: "g6", good: true, moves: ["g7g6"] },
      { key: "queenGuards", good: true, moves: ["d8e7", "d8f6"] },
      { key: "nh6", good: true, moves: ["g8h6"] },
      { key: "d5", good: false, moves: ["d7d5"], reply: "c4d5" },
      { key: "qh4", good: false, moves: ["d8h4"], reply: "h5h4" },
      { key: "f7Check", good: false, moves: ["e8e7", "d8g5"], reply: "h5f7" },
      {
        key: "mated",
        good: false,
        moves: [
          "a7a6",
          "a7a5",
          "b7b6",
          "b7b5",
          "d7d6",
          "h7h6",
          "g7g5",
          "c6b4",
          "c6d4",
          "c6a5",
          "c6e7",
          "c6b8",
          "g8f6",
          "g8e7",
          "f8a3",
          "f8b4",
          "f8c5",
          "f8d6",
          "f8e7",
          "a8b8",
        ],
        reply: "h5f7",
        replyMates: true,
      },
    ],
  },
  {
    // 1.e4 e5 2.Bc4 Nc6 3.Qf3: Qxf7# is threatened again.
    id: "scholars-defend-qf3",
    line: ["e2e4", "e7e5", "f1c4", "b8c6", "d1f3"],
    fen: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 3 3",
    best: "g8f6",
    bestSan: "3...Nf6",
    groups: [
      { key: "nf6", good: true, moves: ["g8f6"] },
      { key: "queenGuards", good: true, moves: ["d8f6", "d8e7"] },
      { key: "f5", good: true, moves: ["f7f5"] },
      // Nh6 here: −0.56 (run 1) / −0.76 (#38): it holds, Black a bit worse.
      { key: "nh6Worse", good: true, moves: ["g8h6"] },
      { key: "f6", good: false, moves: ["f7f6"] },
      { key: "d5", good: false, moves: ["d7d5"], reply: "c4d5" },
      {
        key: "f7Check",
        good: false,
        moves: ["e8e7", "d8h4", "d8g5"],
        reply: "f3f7",
      },
      {
        key: "bishopMates",
        good: false,
        moves: ["c6e7", "g8e7"],
        reply: "c4f7",
        replyMates: true,
      },
      {
        key: "mated",
        good: false,
        moves: [
          "a7a6",
          "a7a5",
          "b7b6",
          "b7b5",
          "d7d6",
          "g7g6",
          "g7g5",
          "h7h6",
          "h7h5",
          "c6b4",
          "c6d4",
          "c6a5",
          "c6b8",
          "f8a3",
          "f8b4",
          "f8c5",
          "f8d6",
          "f8e7",
          "a8b8",
        ],
        reply: "f3f7",
        replyMates: true,
      },
    ],
  },
];

export const defendFigure = (p: DefendPuzzle): Figure => ({
  id: p.id,
  variant: "chess",
  fen: p.fen,
  orientation: "b",
});

/** Every diagram of the page. */
export const SCHOLARS_FIGURES: Figure[] = [
  ...Object.values(QUICK_MATES).map((q) => q.figure),
  ...DEFEND_PUZZLES.map(defendFigure),
];

/** UCI → Move. */
export const uciMove = (uci: string): Move => cmv(uci);

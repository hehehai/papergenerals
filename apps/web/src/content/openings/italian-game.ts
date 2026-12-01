/**
 * /openings/chess/italian-game 意大利开局 (第五批, project threads/63.md):
 * the lines the page replays, the pictures along them, two 「试一试」防守
 * boards (every legal move of the defender sorted into groups) and one
 * lichess puzzle (CC0). Moves in UCI with the SAN the page shows (tests:
 * chess.js writes the same SAN, every picture is the position after its
 * ply, every legal move of a defence is in exactly one group, the puzzle
 * passes the 每日一题 checks).
 *
 * Every 「好 / 不好 / 占优」 on the page was checked with Stockfish (the
 * record is in the project's threads/63-files/engine.md, the raw output in
 * threads/63-files/engine/), not with our engine. A defence move is
 * "good" when Stockfish keeps it within about half a pawn of its best
 * move; each bad group's `reply` is Stockfish's first choice against
 * every move of the group (or one as strong). Words: italian-game.content.ts.
 */
import type { BoardMark } from "@/game/board-scene";
import type {
  DefendGroupData,
  DefendPuzzle,
} from "../checkmates/scholars-mate";
import { cmv, sq, sqs } from "../coords";
import type { TacticPuzzle } from "../tactics/chess";
import type { Figure } from "../types";
import { FRIED_LIVER_LINE } from "./chess";

export interface ItalianLine {
  id: string;
  /** From the starting position. */
  uci: string;
  /** What the page shows for each ply (chess.js SAN). */
  san: string[];
}

const line = (id: string, uci: string, san: string): ItalianLine => ({
  id,
  uci,
  san: san.split(" "),
});

/** 1.e4 e5 2.Nf3 Nc6 3.Bc4: the Italian Game itself. */
export const ITALIAN_START = line(
  "italian",
  "e2e4 e7e5 g1f3 b8c6 f1c4",
  "e4 e5 Nf3 Nc6 Bc4"
);

/**
 * Giuoco Piano, the old central line (Greco): 4.c3 Nf6 5.d4 exd4 6.cxd4
 * Bb4+ 7.Bd2 Bxd2+ 8.Nbxd2 d5! and both sides castle.
 */
export const GIUOCO_LINE = line(
  "giuoco",
  "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d4 e5d4 c3d4 c5b4 c1d2 b4d2 b1d2 d7d5 e4d5 f6d5 d1b3 c6e7 e1g1 e8g8",
  "e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d4 exd4 cxd4 Bb4+ Bd2 Bxd2+ Nbxd2 d5 exd5 Nxd5 Qb3 Nce7 O-O O-O"
);

/** Two Knights, 4.Ng5 d5 5.exd5 Na5! (Chigorin's line) to 10.Ne5. */
export const TWO_KNIGHTS_LINE = line(
  "two-knights",
  "e2e4 e7e5 g1f3 b8c6 f1c4 g8f6 f3g5 d7d5 e4d5 c6a5 c4b5 c7c6 d5c6 b7c6 b5e2 h7h6 g5f3 e5e4 f3e5",
  "e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5 d5 exd5 Na5 Bb5+ c6 dxc6 bxc6 Be2 h6 Nf3 e4 Ne5"
);

/** The Blackburne Shilling trap: 3...Nd4 4.Nxe5? Qg5! 5.Nxf7?? … Nf3#. */
export const SHILLING_LINE = line(
  "shilling",
  "e2e4 e7e5 g1f3 b8c6 f1c4 c6d4 f3e5 d8g5 e5f7 g5g2 h1f1 g2e4 c4e2 d4f3",
  "e4 e5 Nf3 Nc6 Bc4 Nd4 Nxe5 Qg5 Nxf7 Qxg2 Rf1 Qxe4+ Be2 Nf3#"
);

/** 3...Bc5 4.Ng5??: the knight is simply taken (picture only). */
export const GIUOCO_NG5_LINE = line(
  "giuoco-ng5",
  "e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 f3g5",
  "e4 e5 Nf3 Nc6 Bc4 Bc5 Ng5"
);

/** The Fried Liver (shared with /openings/chess). */
export const ITALIAN_FRIED_LIVER: ItalianLine = { ...FRIED_LIVER_LINE };

export const ITALIAN_LINES: ItalianLine[] = [
  ITALIAN_START,
  GIUOCO_LINE,
  TWO_KNIGHTS_LINE,
  ITALIAN_FRIED_LIVER,
  SHILLING_LINE,
  GIUOCO_NG5_LINE,
];

/** The replay boards, by the id the page and dictionary use. */
export const ITALIAN_REPLAYS: Record<string, ItalianLine> = {
  giuoco: GIUOCO_LINE,
  "two-knights": TWO_KNIGHTS_LINE,
  "fried-liver": ITALIAN_FRIED_LIVER,
  shilling: SHILLING_LINE,
};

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
export interface ItalianFigure extends Figure {
  line: string;
  ply: number;
}

export const ITALIAN_FIGURES: ItalianFigure[] = [
  {
    // 3.Bc4: the bishop aims at f7, guarded only by the king.
    id: "italian-game-bc4",
    variant: "chess",
    line: "italian",
    ply: 5,
    fen: "r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R b KQkq - 3 3",
    lastMove: cmv("f1c4"),
    marks: [arrow("c4", "f7"), ring("f7"), ring("e8", "blue")],
  },
  {
    // 3...Nf6, the Two Knights: the knight attacks e4.
    id: "italian-game-two-knights",
    variant: "chess",
    line: "two-knights",
    ply: 6,
    fen: "r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4",
    lastMove: cmv("g8f6"),
    marks: [arrow("f6", "e4"), ring("e4")],
  },
  {
    // 8...d5!: Black hits back at the centre (the pawn attacks c4 and e4).
    id: "italian-game-giuoco-d5",
    variant: "chess",
    line: "giuoco",
    ply: 16,
    fen: "r1bqk2r/ppp2ppp/2n2n2/3p4/2BPP3/5N2/PP1N1PPP/R2QK2R w KQkq - 0 9",
    lastMove: cmv("d7d5"),
    marks: [arrow("d5", "c4"), arrow("d5", "e4"), ring("c4 e4")],
  },
  {
    // 5...Na5!: the knight chases the bishop instead of taking back.
    id: "italian-game-na5",
    variant: "chess",
    line: "two-knights",
    ply: 10,
    fen: "r1bqkb1r/ppp2ppp/5n2/n2Pp1N1/2B5/8/PPPP1PPP/RNBQK2R w KQkq - 1 6",
    lastMove: cmv("c6a5"),
    marks: [arrow("a5", "c4"), ring("c4")],
  },
  {
    // 3...Bc5 4.Ng5??: nothing guards g5, the queen takes it.
    id: "italian-game-ng5-blunder",
    variant: "chess",
    line: "giuoco-ng5",
    ply: 7,
    fen: "r1bqk1nr/pppp1ppp/2n5/2b1p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4",
    lastMove: cmv("f3g5"),
    marks: [arrow("d8", "g5", "red"), ring("g5")],
  },
  {
    // 3...Nd4 4.Nxe5? Qg5!: the queen hits the knight and g2.
    id: "italian-game-shilling-qg5",
    variant: "chess",
    line: "shilling",
    ply: 8,
    fen: "r1b1kbnr/pppp1ppp/8/4N1q1/2BnP3/8/PPPP1PPP/RNBQK2R w KQkq - 1 5",
    lastMove: cmv("d8g5"),
    marks: [arrow("g5", "e5"), arrow("g5", "g2"), ring("e5 g2")],
  },
  {
    // ...7...Nf3#: smothered by its own pieces.
    id: "italian-game-shilling-mate",
    variant: "chess",
    line: "shilling",
    ply: 14,
    fen: "r1b1kbnr/pppp1Npp/8/8/4q3/5n2/PPPPBP1P/RNBQKR2 w Qkq - 2 8",
    lastMove: cmv("d4f3"),
    marks: [ring("e1"), ring("d1 e2 f1 d2 f2", "blue")],
  },
];

/**
 * 「试一试」防守. Groups are filled from Stockfish (engine.md §3): the good
 * ones hold, the bad ones show the reply that punishes them.
 */
const NG5_GROUPS: DefendGroupData[] = [
  { key: "d5", good: true, moves: ["d7d5"] },
  { key: "traxler", good: false, moves: ["f8c5"], reply: "c4f7" },
  {
    key: "bishop",
    good: false,
    moves: ["h8g8", "d8e7", "f6h5", "f6g4", "f6e4", "c6a5", "b7b5"],
    reply: "c4f7",
  },
  { key: "nd5", good: false, moves: ["f6d5"], reply: "g5f7" },
  {
    key: "mated",
    good: false,
    moves: ["c6e7"],
    reply: "c4f7",
    replyMates: true,
  },
  {
    key: "knight",
    good: false,
    moves: [
      "f8e7",
      "f8d6",
      "f8b4",
      "f8a3",
      "e8e7",
      "a8b8",
      "f6g8",
      "c6b8",
      "c6d4",
      "c6b4",
      "h7h6",
      "g7g6",
      "d7d6",
      "b7b6",
      "a7a6",
      "h7h5",
      "a7a5",
    ],
    reply: "g5f7",
  },
];
const QF3_GROUPS: DefendGroupData[] = [
  { key: "ke6", good: true, moves: ["f7e6"] },
  { key: "kg8", good: false, moves: ["f7g8"], reply: "c4d5" },
  {
    key: "lose",
    good: false,
    moves: ["f7e8", "f7e7", "f7g6", "d8f6", "c8f5"],
    reply: "c4d5",
  },
];

export const ITALIAN_DEFENDS: DefendPuzzle[] = [
  {
    // 4.Ng5: knight and bishop both hit f7.
    id: "italian-game-defend-ng5",
    line: ["e2e4", "e7e5", "g1f3", "b8c6", "f1c4", "g8f6", "f3g5"],
    fen: "r1bqkb1r/pppp1ppp/2n2n2/4p1N1/2B1P3/8/PPPP1PPP/RNBQK2R b KQkq - 5 4",
    best: "d7d5",
    bestSan: "4...d5",
    groups: NG5_GROUPS,
  },
  {
    // The Fried Liver, 7.Qf3+: where does the king go?
    id: "italian-game-defend-qf3",
    line: FRIED_LIVER_LINE.uci.split(" ").slice(0, 13),
    fen: "r1bq1b1r/ppp2kpp/2n5/3np3/2B5/5Q2/PPPP1PPP/RNB1K2R b KQ - 1 7",
    best: "f7e6",
    bestSan: "7...Ke6",
    groups: QF3_GROUPS,
  },
];

/** A defence board's picture: Black to move, seen from Black's side. */
export const italianDefendFigure = (p: DefendPuzzle): Figure => ({
  id: p.id,
  variant: "chess",
  fen: p.fen,
  orientation: "b",
});

/**
 * Forgetting f7: a lichess puzzle (CC0, #c6Gnb, from a real Italian
 * Game): Black has just taken the f3 knight; White mates in two through
 * f7. The position keeps the game's move number (9.), so the answer reads
 * like the opening it comes from.
 */
export const ITALIAN_PUZZLE: TacticPuzzle & { lastMove: string } = {
  id: "italian-game-try-f7",
  fen: "1r1qkb1r/ppp2pp1/2np1n1p/4p3/2B1P3/1QP2b1P/PP1P1PP1/RNB1R1K1 w k - 0 9",
  solution: ["c4f7", "e8d7", "b3e6"].map(cmv),
  goal: "mate",
  answer: "9. Bxf7+ Kd7 10. Qe6#",
  ref: "c6Gnb",
  lastMove: "g4f3",
};

/** What goes between a section's paragraphs. */
export type ItalianBlock =
  | { kind: "facts" }
  | { kind: "figures"; ids: string[] }
  | { kind: "replay"; id: string }
  | { kind: "defend"; id: string }
  | { kind: "puzzle" };

/**
 * Each section's blocks and where they go: `at` = after how many of the
 * section's paragraphs (tests: within the section's paragraphs).
 */
export const ITALIAN_BLOCKS: Record<
  string,
  { at: number; block: ItalianBlock }[]
> = {
  what: [
    { at: 1, block: { kind: "figures", ids: ["italian-game-bc4"] } },
    { at: 2, block: { kind: "facts" } },
  ],
  replies: [
    {
      at: 1,
      block: {
        kind: "figures",
        ids: ["opening-italian", "italian-game-two-knights"],
      },
    },
  ],
  "giuoco-piano": [
    { at: 5, block: { kind: "figures", ids: ["italian-game-giuoco-d5"] } },
    { at: 6, block: { kind: "replay", id: "giuoco" } },
  ],
  "two-knights": [
    { at: 4, block: { kind: "defend", id: "italian-game-defend-ng5" } },
    { at: 5, block: { kind: "figures", ids: ["italian-game-na5"] } },
    { at: 6, block: { kind: "replay", id: "two-knights" } },
  ],
  "fried-liver": [
    { at: 1, block: { kind: "figures", ids: ["opening-fried-liver"] } },
    { at: 3, block: { kind: "defend", id: "italian-game-defend-qf3" } },
    { at: 5, block: { kind: "replay", id: "fried-liver" } },
  ],
  pitfalls: [
    { at: 2, block: { kind: "figures", ids: ["italian-game-ng5-blunder"] } },
    { at: 4, block: { kind: "puzzle" } },
  ],
  shilling: [
    {
      at: 2,
      block: {
        kind: "figures",
        ids: ["italian-game-shilling-qg5", "italian-game-shilling-mate"],
      },
    },
    { at: 2, block: { kind: "replay", id: "shilling" } },
  ],
};

/** The diagrams this page registers (figures.ts). */
export const ITALIAN_ALL_FIGURES: Figure[] = [
  ...ITALIAN_FIGURES,
  ...ITALIAN_DEFENDS.map(italianDefendFigure),
  {
    id: ITALIAN_PUZZLE.id,
    variant: "chess",
    fen: ITALIAN_PUZZLE.fen,
    lastMove: cmv(ITALIAN_PUZZLE.lastMove),
  },
];

/** Every diagram shown on the page (structured data `image`). */
export const ITALIAN_FIGURE_IDS: string[] = [
  "italian-game-bc4",
  "opening-italian",
  "italian-game-two-knights",
  "italian-game-giuoco-d5",
  "italian-game-defend-ng5",
  "italian-game-na5",
  "opening-fried-liver",
  "italian-game-defend-qf3",
  "italian-game-ng5-blunder",
  "italian-game-try-f7",
  "italian-game-shilling-qg5",
  "italian-game-shilling-mate",
];

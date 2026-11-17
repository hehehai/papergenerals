/**
 * 规则小题 (第四批 A, project threads/49.md): one chess rule per page —
 * castling, en passant, promotion, stalemate. Each page is a few sections
 * of words (its dictionary) with diagrams, 「试一试」 boards, a replay and
 * small quizzes in between (the blocks below, by section id). Data only:
 * the words are in `<topic>.content.ts`, the page is rule-topic-pages.tsx.
 *
 * Every position and move here is checked by
 * src/content/__tests__/rule-topics.test.ts with our rules (legal, the SAN
 * the page writes is the rules', a quiz's verdict is the position's, a
 * castling picture shows the reason it claims); what is good or bad
 * (「升变成后只能和棋」) was checked with Stockfish — the record is in the
 * project's threads/49-files/engine-checks.md.
 */
import type { Move } from "@papergenerals/game";
import type { Figure } from "../types";

/**
 * A 「试一试」: the side to move plays `solution[0]`, the other side answers
 * `solution[1]`… `goal: "move"` asks for that exact move (易位、吃过路兵、
 * 升变成马); `"mate"` for a checkmate (any mate on the last move counts).
 */
export interface TopicTry {
  id: string;
  fen: string;
  solution: Move[];
  /** The answer as the page writes it (tests: the rules write the same). */
  san: string;
  goal: "move" | "mate";
  /** The move just played (the picture's pencil trail: 「黑方刚走了 d7-d5」). */
  lastMove?: Move;
}

/** A replay board (the Saavedra position): moves from `fen`. */
export interface TopicReplay {
  id: string;
  fen: string;
  /** UCI. */
  moves: string[];
  /** The move list as chess.js writes it (tests). */
  san: string[];
}

/** What a quiz picture shows, for the side to move (tests check it). */
export type Verdict = "checkmate" | "stalemate" | "neither";

/** A quiz picture and the facts its folded answer states (tests). */
export interface TopicQuiz {
  id: string;
  /** Checkmate, stalemate or neither, for the side to move. */
  verdict?: Verdict;
  /** Moves (UCI) the answer says are allowed or not. */
  legal?: { uci: string; ok: boolean }[];
  /** Moves the answer names and what each one does. */
  moves?: { uci: string; san: string; verdict: Verdict }[];
}

export type TopicBlock =
  /** One diagram, or two / four side by side on wide screens. */
  | { kind: "figures"; ids: string[] }
  /** A 「试一试」 board (`tries`). */
  | { kind: "try"; id: string }
  /** A replay board (`replays`). */
  | { kind: "replay"; id: string }
  /** Pictures that each ask a question, with a folded answer (`quiz`). */
  | { kind: "quiz"; ids: string[] }
  /** A boxed note (dictionary `notes.<key>`). */
  | { kind: "note"; key: string };

export interface TopicPage {
  path: string;
  /** Every diagram of the page (also the boards' stand-in pictures). */
  figures: Figure[];
  tries: TopicTry[];
  replays: TopicReplay[];
  /** Quiz pictures (their ids are figures too) and what the answers say. */
  quiz: TopicQuiz[];
  /** What goes after each section's paragraphs (before its `after`). */
  blocks: Record<string, TopicBlock[]>;
}

/**
 * Every diagram of a page: its pictures, then each board's stand-in (a
 * 「试一试」 or a replay starts from the picture of its position).
 */
export const topicFigures = (page: TopicPage): Figure[] => [
  ...page.figures,
  ...page.tries.map((t) => ({
    id: t.id,
    variant: "chess" as const,
    fen: t.fen,
    ...(t.lastMove && { lastMove: t.lastMove }),
    // Black to move: the picture from Black's side, like the live board.
    ...(t.fen.split(" ")[1] === "b" && { orientation: "b" as const }),
  })),
  ...page.replays.map((r) => ({
    id: r.id,
    variant: "chess" as const,
    fen: r.fen,
  })),
];

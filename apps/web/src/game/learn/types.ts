/**
 * 新手教程 (lessons): the data model shared by every variant's course.
 *
 * A course is a list of steps. A step's *logic* (position, marks, what
 * counts as the right move, the opponent's scripted answers) lives in the
 * course file (`xiangqi-course.ts`); its *words* (title, the two little
 * teachers' lines, the task, quiz options, explanations of mistakes) live
 * in the course dictionary (`xiangqi.content.ts`, key `learn-xiangqi`) under
 * `steps.<id>`. Every `{ who, text }` object in that dictionary is a voiced
 * line: the audio script reads the same dictionary (docs/教程开发.md).
 * 国际象棋: chess-course.ts + chess.content.ts (`learn-chess`).
 */
import type { Board, Move, Side, Square, Variant } from "@papergenerals/game";
import type { BoardMark } from "../board-scene";

/** The two little teachers: `a` (云夏 / Ana) and `b` (晓伊 / Maisie). */
export type Speaker = "a" | "b";

export type StepKind = "explain" | "practice" | "quiz" | "battle";

/** Groups of the step list, in order. */
export const LESSON_GROUPS = [
  "board",
  "pieces",
  "rules",
  "drills",
  "battle",
] as const;
export type LessonGroup = (typeof LESSON_GROUPS)[number];

export type LessonMark = BoardMark;

interface StepBase {
  /** In the address (`?step=horse`) and the dictionary (`steps.horse`). */
  id: string;
  group: LessonGroup;
  /** The position shown (the variant's FEN, side to move included). */
  fen: string;
  /** Marks shown while the teachers explain (and until a stage replaces them). */
  marks?: LessonMark[];
}

/** 讲解: a position with marks; 「下一步」 goes on. */
export interface ExplainStep extends StepBase {
  kind: "explain";
  /**
   * Moves played on the board, one after another, after the first line
   * (e.g. 「红方先走」): shown, then the board goes back on replay.
   */
  demo?: Move[];
}

/** What finishes a practice stage. */
export type PracticeGoal =
  /** One of these moves (from → to). */
  | { moves: Move[] }
  /** Any move that gives check. */
  | { kind: "check" }
  /** Any move that mates (or leaves the other side without a move). */
  | { kind: "mate" }
  /** Any legal move (e.g. 应将: every legal move gets out of check). */
  | { kind: "any" };

export interface PracticeStage {
  goal: PracticeGoal;
  /** Marks during this stage (default: the step's marks). */
  marks?: LessonMark[];
  /** The opponent's scripted answer after a right move. */
  reply?: Move;
  /**
   * The move 「提示」 draws (default: the first of `moves`, or the first
   * legal move reaching the goal).
   */
  hint?: Move;
}

/** A wrong move the course expects, with the reason the page gives. */
export interface ExpectedMistake {
  stage?: number;
  move: Move;
  /**
   * The explainer's reason (`whyIllegalXiangqi`), or `not_task` for a
   * legal move that is not the task. Unit tests check both.
   */
  reason: string;
}

/**
 * 练习: the player must play the right move(s). Stage 0's task and lines
 * are the step's `task` / `say`; stage i > 0 uses `stages[i - 1]` of the
 * dictionary entry. A stage with `moves` is about one piece: moving
 * another one is `wrong_piece`. A wrong move gets a gentle explanation (the step's
 * `wrong.<reason>` line, else the course's `why.<reason>`) and another try.
 */
export interface PracticeStep extends StepBase {
  kind: "practice";
  stages: PracticeStage[];
  /**
   * After the last stage, which `outcomes.<key>` line of the dictionary to
   * play before `done` (e.g. how the player got out of check).
   */
  outcome?: (move: Move, board: Board) => string;
  mistakes?: ExpectedMistake[];
}

/** 测验: pick an option, or click a point on the board. */
export interface QuizStep extends StepBase {
  kind: "quiz";
  answer:
    | {
        /** Index of the right one of the dictionary's `options`. */
        choice: number;
      }
    | {
        /** The right points to click. */
        squares: Square[];
      };
}

/** 毕业实战: play the teaching computer from this position until you win. */
export interface BattleStep extends StepBase {
  kind: "battle";
  /** The player's side (the teaching computer plays the other). */
  side: Side;
}

export type LessonStep = ExplainStep | PracticeStep | QuizStep | BattleStep;

export interface Course {
  variant: Variant;
  steps: LessonStep[];
}

/** A voiced line of a dictionary (raw: the dictionary node). */
export interface LessonLine<T = unknown> {
  who: Speaker | T;
  text: T;
}

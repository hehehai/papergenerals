import type { Square, Variant } from "@papergenerals/game";
import type { BoardSurface } from "@/game/board-surface";
import type { CourseEntry } from "@/game/learn/courses";
import type { Narrator, NarratorLine } from "@/game/learn/narrator";
import type { LessonPrefs, LessonProgress } from "@/game/learn/progress";
import type { CourseText, Line } from "@/game/learn/text";

/** Everything a step needs from the page. */
export interface LessonContext {
  variant: Variant;
  entry: CourseEntry;
  text: CourseText;
  index: number;
  total: number;
  scene: BoardSurface | null;
  /** The board's box: overlays over the board (the promotion picker) go here. */
  boardEl: HTMLDivElement | null;
  /** Bumped when a (new) scene is ready: steps re-sync the board. */
  sceneVersion: number;
  /** The step's handler for clicks on the board. */
  setBoardClick: (fn: ((sq: Square) => void) | null) => void;
  /** Which line plays (not how far: TeacherLine follows `narrator` for that). */
  narration: NarratorLine;
  narrator: Narrator;
  /** Speak these lines now (stops what was playing). */
  speak: (lines: Line[]) => void;
  /** A step opened: speak its lines if auto-play is on and allowed. */
  intro: (lines: Line[]) => void;
  stopSpeech: () => void;
  /** No sound: lesson voices off or everything muted. */
  muted: boolean;
  /** The browser wants a click before the first line. */
  needsTap: boolean;
  prefs: LessonPrefs;
  setPrefs: (p: LessonPrefs) => void;
  progress: LessonProgress;
  markDone: (id: string) => void;
  graduate: (name: string) => void;
  go: (index: number) => void;
  openSteps: () => void;
  /** Phones: the card shows only the title, task and buttons. */
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
}

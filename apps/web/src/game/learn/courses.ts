/**
 * The lesson courses by game. A course = steps (logic) + a dictionary
 * (words, `learn-<variant>`) + an audio manifest (audio/<variant>.json).
 */
import type { Variant } from "@papergenerals/game";
import type { Course } from "./types";
import type { AudioManifest, LessonLocale } from "./voices";
import { CHESS_COURSE } from "./chess-course";
import { SHOGI_COURSE } from "./shogi-course";
import { XIANGQI_COURSE } from "./xiangqi-course";

export interface CourseEntry {
  course: Course;
  /** The course's audio manifest (a lazy chunk). */
  manifest: () => Promise<AudioManifest>;
}

export const COURSES: Partial<Record<Variant, CourseEntry>> = {
  xiangqi: {
    course: XIANGQI_COURSE,
    manifest: () =>
      import("./audio/xiangqi.json").then((m) => m.default as AudioManifest),
  },
  chess: {
    course: CHESS_COURSE,
    manifest: () =>
      import("./audio/chess.json").then((m) => m.default as AudioManifest),
  },
  shogi: {
    course: SHOGI_COURSE,
    manifest: () =>
      import("./audio/shogi.json").then((m) => m.default as AudioManifest),
  },
};

/** Games that have lessons. */
/** URL of a line's recording, or null when it has none. */
export function lineUrl(
  manifest: AudioManifest | null,
  course: string,
  locale: LessonLocale,
  key: string
): string | null {
  const file = manifest?.lines[locale]?.[key]?.file;
  return file ? `/media/tutorial/${course}/${locale}/${file}` : null;
}

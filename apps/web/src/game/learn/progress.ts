/**
 * 新手教程进度: per game, on this device (localStorage `pg-learn:<variant>`),
 * plus the page's preferences (`pg-learn-prefs`: play the teachers' lines
 * when a step opens).
 */
import type { Variant } from "@papergenerals/game";
import { readJson, removeKey, STORAGE_KEYS, writeJson } from "@/lib/storage";

export interface LessonProgress {
  v: 1;
  /** The step last opened (null = the first one). */
  step: string | null;
  /** Steps finished, in the order they were finished. */
  done: string[];
  /** When the graduation game was won (ms), with the name on the certificate. */
  graduated: { at: number; name: string } | null;
}

export const EMPTY_PROGRESS: LessonProgress = Object.freeze({
  v: 1,
  step: null,
  done: [],
  graduated: null,
}) as LessonProgress;

const key = (variant: Variant) => `${STORAGE_KEYS.learnPrefix}${variant}`;

/** Validate stored progress (anything else → empty). */
export function parseProgress(
  raw: unknown,
  stepIds: readonly string[]
): LessonProgress {
  if (!raw || typeof raw !== "object") return { ...EMPTY_PROGRESS, done: [] };
  const r = raw as Partial<LessonProgress>;
  if (r.v !== 1) return { ...EMPTY_PROGRESS, done: [] };
  const known = new Set(stepIds);
  const done = Array.isArray(r.done)
    ? [
        ...new Set(
          r.done.filter(
            (s): s is string => typeof s === "string" && known.has(s)
          )
        ),
      ]
    : [];
  const g = r.graduated;
  return {
    v: 1,
    step: typeof r.step === "string" && known.has(r.step) ? r.step : null,
    done,
    graduated:
      g &&
      typeof g === "object" &&
      typeof g.at === "number" &&
      typeof g.name === "string"
        ? { at: g.at, name: g.name.slice(0, 40) }
        : null,
  };
}

export function loadProgress(
  variant: Variant,
  stepIds: readonly string[]
): LessonProgress {
  return parseProgress(readJson(key(variant)), stepIds);
}

/**
 * Has this device graduated from a game's course? (Without the course's
 * steps: pages outside the lessons, e.g. the 人机 result, ask this.)
 */
export function hasGraduated(variant: Variant): boolean {
  return loadProgress(variant, []).graduated !== null;
}

export function saveProgress(variant: Variant, p: LessonProgress) {
  // (private mode / quota: progress just won't persist)
  writeJson(key(variant), p);
}

export function clearProgress(variant: Variant) {
  removeKey(key(variant));
}

export interface LessonPrefs {
  /** Play the teachers' lines when a step opens (after the first click). */
  autoplay: boolean;
  /** Classic pieces (汉字 discs, no characters) on the lesson board. */
  classic: boolean;
}

const PREFS = STORAGE_KEYS.learnPrefs;
export const DEFAULT_PREFS: LessonPrefs = { autoplay: true, classic: false };

export function loadPrefs(): LessonPrefs {
  const raw = readJson(PREFS) as Partial<LessonPrefs> | null;
  return {
    autoplay: typeof raw?.autoplay === "boolean" ? raw.autoplay : true,
    classic: raw?.classic === true,
  };
}

export function savePrefs(p: LessonPrefs) {
  writeJson(PREFS, p);
}

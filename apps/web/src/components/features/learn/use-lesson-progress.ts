/**
 * Where the player is in a course: progress on this device (steps done,
 * graduated, the step last opened), the step on screen (`?step=`, else the
 * last one) kept in the address, and moving between steps.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Course } from "@/game/learn/types";
import {
  clearProgress,
  EMPTY_PROGRESS,
  type LessonProgress,
  loadProgress,
  saveProgress,
} from "@/game/learn/progress";
import { useLocalizedNavigate } from "@/hooks/use-localized-navigate";

export function useLessonProgress(course: Course, stepParam?: string) {
  const variant = course.variant;
  const ids = useMemo(() => course.steps.map((s) => s.id), [course]);
  const navigate = useLocalizedNavigate();
  const [progress, setProgressState] = useState<LessonProgress | null>(null);
  useEffect(() => setProgressState(loadProgress(variant, ids)), [variant, ids]);
  const setProgress = useCallback(
    (fn: (p: LessonProgress) => LessonProgress) =>
      setProgressState((prev) => {
        const next = fn(prev ?? { ...EMPTY_PROGRESS, done: [] });
        saveProgress(variant, next);
        return next;
      }),
    [variant]
  );

  const paramIndex = stepParam ? ids.indexOf(stepParam) : -1;
  const savedIndex = progress?.step ? ids.indexOf(progress.step) : -1;
  const index = paramIndex >= 0 ? paramIndex : Math.max(0, savedIndex);
  const step = course.steps[index]!;

  // The address names the step on screen (refresh / share).
  useEffect(() => {
    if (!progress) return;
    if (stepParam !== step.id)
      void navigate({
        to: "/learn/$variant",
        params: { variant },
        search: { step: step.id },
        replace: true,
      });
    if (progress.step !== step.id)
      setProgress((p) => ({ ...p, step: step.id }));
  }, [progress, stepParam, step.id, navigate, variant, setProgress]);

  const go = useCallback(
    (i: number) => {
      const target =
        course.steps[Math.max(0, Math.min(course.steps.length - 1, i))]!;
      void navigate({
        to: "/learn/$variant",
        params: { variant },
        search: { step: target.id },
      });
    },
    [course, navigate, variant]
  );
  const markDone = useCallback(
    (id: string) =>
      setProgress((p) =>
        p.done.includes(id) ? p : { ...p, done: [...p.done, id] }
      ),
    [setProgress]
  );
  const graduate = useCallback(
    (name: string) =>
      setProgress((p) => ({ ...p, graduated: { at: Date.now(), name } })),
    [setProgress]
  );
  const startOver = useCallback(() => {
    clearProgress(variant);
    setProgressState({ ...EMPTY_PROGRESS, done: [] });
    go(0);
  }, [variant, go]);

  return { progress, index, step, go, markDone, graduate, startOver };
}

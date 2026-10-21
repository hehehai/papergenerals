import { useEffect, useState } from "react";
import { msToNextSecond, runningClock } from "@/game/clock";

/**
 * A player's clock as shown: while `active` and running (`base` at
 * `startedAt`, server time = device time + `offset`) it re-renders once
 * per shown second and counts down; otherwise it shows `clock`.
 */
export function useCountdown({
  clock,
  active,
  base,
  startedAt,
  offset,
}: {
  clock: number | null;
  active: boolean;
  base?: number;
  startedAt?: number | null;
  offset: number;
}): { current: number | null; ticking: boolean } {
  const [tick, setTick] = useState<{
    now: number;
    startedAt: number;
  } | null>(null);
  const ticking = active && base !== undefined && startedAt != null;
  useEffect(() => {
    if (!ticking || base === undefined || startedAt == null) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const now = Date.now();
      const left = base - (now + offset - startedAt);
      setTick({ now, startedAt });
      if (left <= 0) return;
      timer = setTimeout(schedule, msToNextSecond(left));
    };
    timer = setTimeout(schedule, 0);
    return () => clearTimeout(timer);
  }, [base, offset, startedAt, ticking]);

  const now = tick && tick.startedAt === startedAt ? tick.now : null;
  const current =
    ticking && base !== undefined && startedAt != null && now !== null
      ? runningClock(base, startedAt, now, offset)
      : clock;
  return { current, ticking };
}

/**
 * Milliseconds left until the server time `at` (server time = device time +
 * `offset`), re-rendering once per second; null without `at`. Never below 0.
 */
export function useTimeLeft(at: number | null | undefined, offset: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (at == null) return;
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const t = Date.now();
      setNow(t);
      const left = at - (t + offset);
      if (left <= 0) return;
      timer = setTimeout(schedule, msToNextSecond(left));
    };
    schedule();
    return () => clearTimeout(timer);
  }, [at, offset]);
  return at == null ? null : Math.max(0, at - (now + offset));
}

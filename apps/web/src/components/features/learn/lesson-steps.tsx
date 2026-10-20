/**
 * The step list: groups (认识棋盘 / 认识棋子 / 规则 / 小练习 / 毕业实战),
 * finished steps ticked, the current one highlighted; any step can be
 * opened. 「从头再来」 clears the progress (asks first).
 */
import { useState } from "react";
import { useIntlayer } from "react-intlayer";
import { DoodleButton } from "@/components/doodle";
import {
  LESSON_GROUPS,
  type LessonGroup,
  type LessonStep,
} from "@/game/learn/types";
import type { CourseText } from "@/game/learn/text";
import { cn } from "@/lib/utils";

export function useGroupNames(): Record<LessonGroup, string> {
  const { groups } = useIntlayer("learn");
  return {
    board: groups.board.value,
    pieces: groups.pieces.value,
    rules: groups.rules.value,
    drills: groups.drills.value,
    battle: groups.battle.value,
  };
}

export function LessonSteps({
  steps,
  text,
  current,
  done,
  onPick,
  onStartOver,
}: {
  steps: LessonStep[];
  text: CourseText;
  current: number;
  done: string[];
  onPick: (index: number) => void;
  onStartOver: () => void;
}) {
  const { lesson: l } = useIntlayer("learn");
  const groupNames = useGroupNames();
  const [asking, setAsking] = useState(false);
  return (
    <nav aria-label={l.stepsTitle.value} className="flex flex-col gap-3">
      <p className="px-1 font-hand text-[18px] text-pencil">
        {l.progress({ done: done.length, total: steps.length })}
      </p>
      {LESSON_GROUPS.map((group) => {
        const items = steps
          .map((s, i) => ({ s, i }))
          .filter(({ s }) => s.group === group);
        if (!items.length) return null;
        return (
          <section key={group}>
            <h2 className="px-1 pb-1 font-hand text-[19px] text-crayon-red">
              {groupNames[group]}
            </h2>
            <ol className="flex flex-col gap-0.5">
              {items.map(({ s, i }) => {
                const isDone = done.includes(s.id);
                const on = i === current;
                return (
                  <li key={s.id}>
                    <button
                      aria-current={on ? "step" : undefined}
                      className={cn(
                        "dd-focus flex w-full items-center gap-2 rounded-[var(--dd-wobble)] px-2 py-1.5 text-left transition-colors",
                        on
                          ? "bg-crayon-yellow-light text-ink"
                          : "text-ink-soft hover:bg-[rgba(47,43,58,.06)]"
                      )}
                      data-done={isDone || undefined}
                      data-step={s.id}
                      onClick={() => onPick(i)}
                      type="button"
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "grid size-6 shrink-0 place-items-center rounded-full border-[1.5px] font-cute text-[13px]",
                          isDone
                            ? "border-crayon-green bg-crayon-green-light text-crayon-green-text"
                            : on
                              ? "border-ink bg-white"
                              : "border-[rgba(47,43,58,.35)]"
                        )}
                      >
                        {isDone ? "✓" : i + 1}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-cute text-[15px]">
                        {text.steps[s.id]?.title ?? s.id}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
      <div className="mt-2 px-1">
        {asking ? (
          <div className="flex flex-col gap-2">
            <p className="font-hand text-[17px] text-ink">{l.startOverAsk}</p>
            <div className="flex gap-2">
              <DoodleButton
                data-testid="lesson-start-over-yes"
                onClick={() => {
                  setAsking(false);
                  onStartOver();
                }}
                size="xs"
                tone="red"
              >
                {l.yes}
              </DoodleButton>
              <DoodleButton onClick={() => setAsking(false)} size="xs">
                {l.no}
              </DoodleButton>
            </div>
          </div>
        ) : (
          <button
            className="dd-focus font-hand text-[17px] text-pencil underline decoration-dashed underline-offset-4 hover:text-ink"
            data-testid="lesson-start-over"
            onClick={() => setAsking(true)}
            type="button"
          >
            ↺ {l.startOver}
          </button>
        )}
      </div>
    </nav>
  );
}

import { useEffect, useRef, useSyncExternalStore } from "react";
import { useIntlayer } from "react-intlayer";
import { LoaderMark } from "@/components/doodle/loader";
import type { Narrator } from "@/game/learn/narrator";
import type { Line } from "@/game/learn/text";
import { cn } from "@/lib/utils";
import { TeacherAvatar, useTeacherNames } from "./teachers";

/** A teacher's speech bubble; the part already spoken is highlighted. */
export function TeacherLine({
  line,
  narrator,
  speaking,
  tone,
}: {
  line: Line;
  narrator: Narrator;
  /** This line is the one being spoken. */
  speaking: boolean;
  tone?: "bad" | "good";
}) {
  const names = useTeacherNames();
  const { voiceLoading } = useIntlayer("learn");
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (speaking)
      ref.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [speaking]);
  // Subtitles: the part already spoken is marked (by characters, as the
  // voice goes). Only this line re-renders, when one more character is said.
  const chars = Array.from(line.text);
  const said = useSyncExternalStore(
    narrator.subscribe,
    () =>
      speaking && narrator.state.key === line.key
        ? Math.round(chars.length * narrator.state.progress)
        : 0,
    () => 0
  );
  // The recording is still on its way (slow network): a pencil by the name.
  const loading = useSyncExternalStore(
    narrator.subscribe,
    () =>
      speaking &&
      narrator.getLine().key === line.key &&
      narrator.getLine().loading,
    () => false
  );
  return (
    <li
      className={cn(
        "flex items-start gap-2.5",
        line.who === "b" && "flex-row-reverse"
      )}
      data-line={line.key}
      data-speaking={speaking || undefined}
      ref={ref}
    >
      <TeacherAvatar
        className={cn(
          "transition-transform",
          speaking && "-rotate-6 scale-110"
        )}
        size={42}
        who={line.who}
      />
      <div
        className={cn(
          "relative min-w-0 flex-1 rounded-[14px_16px_15px_13px] border-[1.5px] px-3 py-2",
          tone === "bad"
            ? "border-crayon-red bg-crayon-red-light"
            : tone === "good"
              ? "border-crayon-green bg-crayon-green-light"
              : speaking
                ? "border-ink bg-white"
                : "border-[rgba(47,43,58,.35)] bg-paper-white"
        )}
      >
        <p
          className={cn(
            "font-hand text-[14px] text-pencil",
            line.who === "b" && "text-right"
          )}
        >
          {names[line.who]}
          {loading && (
            <span
              className="ml-1.5 inline-flex align-[-2px] text-crayon-blue"
              data-testid="voice-loading"
              role="status"
            >
              <LoaderMark />
              <span className="sr-only">{voiceLoading}</span>
            </span>
          )}
        </p>
        <p className="font-read text-[16px] leading-relaxed text-ink">
          {speaking ? (
            <>
              <span className="rounded-sm bg-[rgba(255,212,59,.55)]">
                {chars.slice(0, said).join("")}
              </span>
              {chars.slice(said).join("")}
            </>
          ) : (
            line.text
          )}
        </p>
      </div>
    </li>
  );
}

/**
 * One game's puzzle on /puzzles: today's, or a practice one after
 * 「再来一题」 / a level picked. The board is the content pages' 「试一试」
 * island (3D or 2D, wrong moves explained, 看答案, play on against the
 * computer) over a server-drawn picture of the position. Solving records
 * the puzzle on this device (puzzle-record.ts); the library for more
 * puzzles is loaded only when asked for.
 */
import { useState, useSyncExternalStore } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import type { PuzzleView } from "@/content/puzzles/library";
import {
  PUZZLE_LEVELS,
  type PuzzleLevel,
  readPuzzle,
} from "@/content/puzzles/types";
import { FIGURE_SIZE } from "@/content/types";
import { toLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ArticleSection } from "../content/article-layout";
import { BoardIsland, fenTurn, ISLAND_BUTTON } from "../content/board-island";
import { PositionDiagram } from "../content/position-diagram";
import { LINK_CLASS } from "../content/rich-text";
import { saveSolve, usePuzzleRecord } from "./puzzle-record";

const noop = () => () => {};
/** True once the page runs in the browser (buttons work from then on). */
const useHydrated = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false
  );

/** The words of a puzzle: its prompt (「红先走，一步将死对方」) and the picture's alt. */
export function usePuzzleWords() {
  const c = useIntlayer("puzzles-page");
  const ui = useIntlayer("content-ui");
  return (view: PuzzleView) => {
    const side = ui.island.sides[fenTurn(view.fen)][view.variant].value;
    const goal = c.goals[String(view.level) as "1" | "2" | "3"].value;
    const prompt = c.prompt({ side, goal }).value;
    return {
      prompt,
      alt: c.alt({ variant: c.variants[view.variant].value, prompt }).value,
    };
  };
}

export function PuzzleCard({
  daily,
  day,
}: {
  daily: PuzzleView;
  /** The UTC day of `daily`. */
  day: string;
}) {
  const c = useIntlayer("puzzles-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const hydrated = useHydrated();
  const record = usePuzzleRecord();
  const words = usePuzzleWords();
  const [view, setView] = useState(daily);
  const [status, setStatus] = useState<"playing" | "solved" | "answered">(
    "playing"
  );
  const [loading, setLoading] = useState(false);
  const variant = daily.variant;
  const practice = view.id !== daily.id;
  const { prompt, alt } = words(view);
  const level = String(view.level) as "1" | "2" | "3";

  const load = async (to: PuzzleLevel) => {
    setLoading(true);
    try {
      const { nextPuzzle } = await import("@/content/puzzles/library");
      const done = new Set(record?.solved ?? []);
      setView(await nextPuzzle(variant, to, done, view.id));
      setStatus("playing");
    } finally {
      setLoading(false);
    }
  };

  const markAnswered = () =>
    setStatus((s) => (s === "solved" ? s : "answered"));

  const onSolved = () => {
    if (status !== "answered")
      saveSolve(view.id, variant, practice ? null : day);
    setStatus("solved");
  };

  const { width } = FIGURE_SIZE[variant];
  const solver = fenTurn(view.fen);
  return (
    <ArticleSection
      heading={practice ? c.practice[variant] : c.daily[variant]}
      id={variant}
    >
      <p className="mt-2 font-cute text-[1.05rem] text-pencil">
        <span className="text-crayon-red">{c.levels[level]}</span>
        {/* ✓: today's puzzle counts when solved today (as in 我的记录). */}
        {(practice
          ? record?.solved.includes(view.id)
          : record?.days[day]?.includes(variant)) && (
          <span className="ml-3 text-[#2f9e44]">✓ {c.record.done}</span>
        )}
      </p>
      <h3 className="mt-2 font-cute text-[1.35rem] text-ink">{prompt}</h3>
      <div data-puzzle={view.id}>
        <BoardIsland
          alt={alt}
          caption={
            // Two folds: opening the hint doesn't show the answer; opening
            // the answer counts like 「看答案」 (a solve after it isn't recorded).
            <div className="mt-1 flex flex-col items-center font-read text-[1rem] text-ink-soft">
              <details>
                <summary className="dd-focus cursor-pointer font-hand text-[1.2rem] text-pencil">
                  {c.hintLabel}
                </summary>
                <p className="mt-1">{c.hints[level]}</p>
              </details>
              <details
                onToggle={(e) => {
                  if (e.currentTarget.open) markAnswered();
                }}
              >
                <summary className="dd-focus cursor-pointer font-hand text-[1.2rem] text-pencil">
                  {c.answerLabel}
                </summary>
                <p className="mt-1" data-testid="puzzle-answer">
                  {c.answerLabel}
                  {ui.colon}
                  <strong>{view.answer[locale]}</strong>
                </p>
              </details>
            </div>
          }
          fen={view.fen}
          figure={`puzzle-${variant}`}
          key={view.id}
          mode={{
            kind: "puzzle",
            solution: readPuzzle(variant, view).solution,
            answer: view.answer[locale],
            goal: view.level === 2 ? "material" : "mate",
          }}
          onAnswer={markAnswered}
          onSolved={onSolved}
          picture={
            <PositionDiagram
              alt={alt}
              fen={view.fen}
              orientation={variant === "chess" ? solver : "r"}
              variant={variant}
            />
          }
          variant={variant}
          width={width}
        />
      </div>
      <div
        className="mx-auto mt-3 flex flex-col items-center gap-3"
        style={{ maxWidth: width }}
      >
        {status !== "playing" && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {status === "solved" && (
              <span className="font-hand text-[1.3rem] text-[#2f9e44]">
                {c.nice}
              </span>
            )}
            <button
              className={cn(
                ISLAND_BUTTON,
                "border-crayon-red bg-[#fff1b8] text-[1.1rem]"
              )}
              data-testid="puzzle-more"
              disabled={loading}
              onClick={() => void load(view.level)}
              type="button"
            >
              {loading ? c.finding : c.more} →
            </button>
          </div>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2 font-cute text-[1rem] text-pencil">
          <span>{c.pickLevel}</span>
          {PUZZLE_LEVELS.map((l) => (
            <button
              aria-pressed={view.level === l}
              className={cn(
                ISLAND_BUTTON,
                "h-9 px-2.5 text-[0.95rem]",
                view.level === l && "bg-[#fff1b8]"
              )}
              data-testid={`puzzle-level-${l}`}
              disabled={!hydrated || loading}
              key={l}
              onClick={() => void load(l)}
              type="button"
            >
              {c.levels[String(l) as "1" | "2" | "3"]}
            </button>
          ))}
          {practice && (
            <button
              className={cn(ISLAND_BUTTON, "h-9 px-2.5 text-[0.95rem]")}
              data-testid="puzzle-today"
              onClick={() => {
                setView(daily);
                setStatus("playing");
              }}
              type="button"
            >
              {c.backToday}
            </button>
          )}
        </div>
        <p className="text-center font-read text-pencil text-sm">
          {view.ref
            ? c.source.chess({
                link: (
                  <a
                    className={LINK_CLASS}
                    href={`https://lichess.org/training/${view.ref}`}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {c.source.chessLink({ id: view.ref })}
                  </a>
                ),
              })
            : c.source.xiangqi}
        </p>
      </div>
    </ArticleSection>
  );
}

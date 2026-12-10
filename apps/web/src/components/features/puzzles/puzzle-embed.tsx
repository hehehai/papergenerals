/**
 * The 每日一题 widget other sites put in an iframe (/embed/puzzle?variant=…;
 * lib/embed.ts). Today's puzzle of one game, server-rendered (prompt,
 * picture of the position, folded hint and answer), then playable on the
 * 2D board of the content pages' 「试一试」 island — the same checks and
 * explanations as /puzzles, without three.js. Links open a new tab; the
 * credit at the bottom links to /puzzles. Nothing is stored: no record,
 * no cookie, no account.
 */
import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import { utcDay } from "@/content/puzzles/daily";
import type { PuzzleView } from "@/content/puzzles/library";
import { readPuzzle } from "@/content/puzzles/types";
import { FIGURE_SIZE } from "@/content/types";
import { localizedPath, toLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { BoardIsland, fenTurn } from "../content/board-island";
import { PositionDiagram } from "../content/position-diagram";

const LINK =
  "dd-focus underline decoration-[1.5px] decoration-crayon-blue/60 underline-offset-[3px] hover:decoration-crayon-blue";

export function PuzzleEmbed({
  puzzle,
  day,
}: {
  puzzle: PuzzleView;
  day: string;
}) {
  const c = useIntlayer("puzzle-embed");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const router = useRouter();
  const [solved, setSolved] = useState(false);
  const { variant } = puzzle;
  const level = String(puzzle.level) as "1" | "2" | "3";
  const solver = fenTurn(puzzle.fen);
  const side = ui.island.sides[solver][variant].value;
  const prompt = c.prompt({ side, goal: c.goals[level].value }).value;
  const alt = c.alt({ variant: c.variants[variant].value, prompt }).value;
  const puzzlesUrl = localizedPath("/puzzles", locale);

  // A page left open past midnight UTC: today's puzzle, like /puzzles.
  useEffect(() => {
    const check = () => {
      if (utcDay() !== day) void router.invalidate();
    };
    check();
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", onVisible);
    // Open and untouched past 00:00 UTC: the new puzzle comes by itself.
    const next = new Date(`${day}T00:00:00Z`).getTime() + 86_400_000;
    const timer = window.setTimeout(
      check,
      Math.min(Math.max(next - Date.now() + 1000, 1000), 2_147_000_000)
    );
    return () => {
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", onVisible);
      window.clearTimeout(timer);
    };
  }, [day, router]);

  return (
    <div className="flex min-h-dvh flex-col" data-testid="puzzle-embed">
      <main className="mx-auto w-full max-w-[600px] flex-1 px-3 pt-3 pb-2">
        <p className="font-cute text-[1.05rem] text-pencil">
          {c.heading[variant]}
          <span className="ml-2 text-crayon-red">{c.levels[level]}</span>
          {solved && <span className="ml-2 text-[#2f9e44]">✓ {c.nice}</span>}
        </p>
        <h1
          className="mt-1 font-cute text-[1.3rem] text-ink leading-snug"
          data-testid="embed-prompt"
        >
          {prompt}
        </h1>
        <div
          className="[&_figure]:mt-2 [&_figure>div:nth-child(2)]:mt-1 [&_figure>div:nth-child(2)]:min-h-0 [&_figure>div:nth-child(2)]:gap-1.5"
          data-puzzle={puzzle.id}
        >
          <BoardIsland
            alt={alt}
            board="2d"
            caption={
              <div className="flex flex-wrap items-start justify-center gap-x-5 font-read text-[0.95rem]">
                <details>
                  <summary className="cursor-pointer font-medium">
                    {c.hintLabel}
                  </summary>
                  <p className="mt-1 max-w-[34ch] text-left">
                    {c.hints[level]}
                  </p>
                </details>
              </div>
            }
            fen={puzzle.fen}
            figure={`embed-${variant}`}
            key={puzzle.id}
            mode={{
              kind: "puzzle",
              solution: readPuzzle(variant, puzzle).solution,
              answer: puzzle.answer[locale === "zh" ? "zh" : "en"],
              goal: puzzle.level === 2 ? "material" : "mate",
            }}
            newTab
            noAi
            tapOnly
            onSolved={() => setSolved(true)}
            picture={
              <PositionDiagram
                alt={alt}
                fen={puzzle.fen}
                orientation={variant === "chess" ? solver : "r"}
                variant={variant}
              />
            }
            variant={variant}
            width={FIGURE_SIZE[variant].width}
          />
        </div>
      </main>
      <footer className="sticky bottom-0 flex flex-wrap items-baseline justify-center gap-x-4 border-[rgb(47_43_58/0.18)] border-t bg-[#fbf8f1]/95 px-3 py-1.5 font-cute text-[1rem]">
        <a
          className={cn(LINK, "text-ink")}
          data-testid="embed-credit"
          href={puzzlesUrl}
          rel="noopener"
          target="_blank"
        >
          {c.credit}
        </a>
        <a
          className={cn(LINK, "text-crayon-blue")}
          data-testid="embed-more"
          href={`${puzzlesUrl}#${variant}`}
          rel="noopener"
          target="_blank"
          title={c.newDay.value}
        >
          {c.more}
        </a>
      </footer>
    </div>
  );
}

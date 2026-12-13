/**
 * An interactive board on a content page (docs/内容页开发.md): replaying a
 * famous game, or a 「试一试」 puzzle. The server sends the diagram of its
 * position and a row of (disabled) controls, so the page reads and looks
 * complete without JavaScript; once the page has loaded and the reader
 * scrolls near it, the live board (board-island-live.tsx, with the 3D or
 * 2D board) is loaded on top of the picture — same box, nothing jumps. It
 * lets go of its board again when scrolled far away (a page of ten puzzles
 * never keeps ten WebGL boards).
 */
import type { Move, Side, Variant } from "@papergenerals/game";
import { lazy, type ReactNode, Suspense, useRef } from "react";
import { useIntlayer } from "react-intlayer";
import { LocalizedLink } from "@/components/i18n/localized-link";
import { WidgetBoundary } from "@/components/shared/widget-boundary";
import { useAfterLoad } from "@/hooks/use-after-load";
import { useInView } from "@/hooks/use-in-view";
import { cn } from "@/lib/utils";
import { aiLinkRel, aiSearch } from "./ai-link";
import { FigureImage, figureSize } from "./content-figure";
import { CAPTION } from "./typography";

const LiveBoard = lazy(() => import("./board-island-live"));

export type IslandMode =
  | {
      kind: "replay";
      /**
       * The game's moves from `fen`: a chess PGN (read by the live board,
       * so the page itself never loads chess.js) or the moves themselves.
       */
      pgn?: string;
      moves?: Move[];
      /** What the move list shows for each ply (SAN / 炮二平五). */
      labels: string[];
    }
  | {
      kind: "puzzle";
      /** The solver's moves and the answers between them. */
      solution: Move[];
      /** The answer as written (`Rd8#`, `马七进六`). */
      answer: string;
      /**
       * What the last move does: checkmate (default), win a piece (每日一题
       * ★★) or just be the move asked for (规则小题: 「现在就易位」「吃过路兵」
       * 「升变成马」 — a promotion must be to the piece in `solution`).
       */
      goal?: "mate" | "material" | "move";
      /** `goal: "move"`: said after 「对啦！」 (why the move is right). */
      praise?: string;
    }
  | {
      /**
       * 「试一试」防守: the reader plays one move for the side to move. Every
       * legal move is in one of the groups (tests): a good one is praised
       * with its reason; a bad one is shown with the other side's answer
       * (`reply`) and its reason, and stays until 「再来一次」.
       */
      kind: "defend";
      groups: DefendGroup[];
      /** 「看答案」 plays this move (the strong engine's choice)… */
      best: Move;
      /** …written like this (`3...g6`). */
      answer: string;
    };

/** A group of a defence puzzle's moves that hold (or fail) for one reason. */
export interface DefendGroup {
  moves: Move[];
  good: boolean;
  /** Why (shown after the move, in the page's language). */
  why: string;
  /** Bad moves: the other side's answer that shows why. */
  reply?: Move;
}

export interface IslandProps {
  /** The diagram shown until the board is up (its position = `fen`). */
  figure: string;
  alt: string;
  variant: Variant;
  /** The position the board starts from. */
  fen: string;
  mode: IslandMode;
  caption?: ReactNode;
  /**
   * Drawn instead of the diagram `figure` (每日一题: a server-drawn SVG of
   * the day's position); `figure` then only names the board (test hook).
   */
  picture?: ReactNode;
  /** Width of `picture` (CSS px; the diagram's width otherwise). */
  width?: number;
  /** A puzzle solved by the reader (not by 「看答案」). */
  onSolved?: () => void;
  /** 「看答案」 pressed. */
  onAnswer?: () => void;
  /**
   * Always this board, without the 3D / 2D switch (the embed widget: 2D
   * only, so three.js is never loaded).
   */
  board?: "2d";
  /** Links open in a new tab (the embed widget, inside another site). */
  newTab?: boolean;
  /** No 「从这个局面和电脑接着下」 row (the embed widget: room is short). */
  noAi?: boolean;
  /**
   * The first message only says how to move (「点一个棋子…」), not whose turn
   * it is: the embed widget's heading already says 「红方先走，…」.
   */
  tapOnly?: boolean;
}

/** The frame both the stand-in and the live board use (same size). */
export function IslandFrame({
  figure,
  board,
  controls,
  caption,
  width: wide,
}: {
  figure: string;
  board: ReactNode;
  controls: ReactNode;
  caption?: ReactNode;
  width?: number;
}) {
  const width = wide ?? figureSize(figure).width;
  return (
    <figure
      className="mx-auto mt-8"
      data-island={figure}
      style={{ maxWidth: width }}
    >
      <div className="relative overflow-hidden rounded-sm shadow-[0_2px_6px_rgb(80_60_30/0.18)]">
        {board}
      </div>
      <div className="mt-3 flex min-h-[3.5rem] flex-wrap items-center justify-center gap-2">
        {controls}
      </div>
      {caption && (
        <figcaption className={`mt-1 text-center ${CAPTION}`}>
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export const ISLAND_BUTTON =
  "dd-focus inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-md border-[1.5px] border-[rgb(47_43_58/0.55)] bg-white/80 px-3.5 font-cute text-[1.0625rem] text-ink md:text-[1.125rem] transition-colors hover:bg-[#fff6d6] disabled:cursor-default disabled:opacity-45 disabled:hover:bg-white/80";

/**
 * The side to move in a FEN / SFEN (written second):
 * - Chess & Xiangqi: `w` / `r` = `"r"` (White / Red), `b` = `"b"` (Black).
 * - Shogi SFEN: `b` = `"r"` (Sente / 先手), `w` = `"b"` (Gote / 后手).
 */
export const fenTurn = (fen: string, variant?: Variant): Side => {
  const turn = fen.trim().split(/\s+/)[1];
  return variant === "shogi"
    ? turn === "w"
      ? "b"
      : "r"
    : turn === "b"
      ? "b"
      : "r";
};

export interface ReplayControls {
  ply: number;
  total: number;
  playing: boolean;
  show: (ply: number) => void;
  toggle: () => void;
}

export interface PuzzleControls {
  canReset: boolean;
  canAnswer: boolean;
  reset: () => void;
  answer: () => void;
}

/**
 * The row under the board: a message, the buttons, and the link to play on
 * against the computer. The stand-in draws the same row with the buttons
 * off, so nothing moves when the live board arrives (and the link works
 * without JavaScript-free crawlers missing it).
 */
export function IslandControls({
  kind,
  message,
  success = false,
  replay,
  puzzle,
  ai,
  newTab = false,
}: {
  kind: IslandMode["kind"];
  message: string;
  success?: boolean;
  replay?: ReplayControls;
  puzzle?: PuzzleControls;
  /**
   * Where 「从这个局面和电脑接着下」 starts (null: the game is over; false:
   * never, and no room kept for it).
   */
  ai: { variant: Variant; fen: string; side: Side } | null | false;
  /** 「从这个局面和电脑接着下」 opens a new tab (the embed widget). */
  newTab?: boolean;
}) {
  const c = useIntlayer("content-ui").island;
  const off = (cond: boolean) => !cond;
  return (
    <>
      <p
        aria-live="polite"
        className={cn(
          "min-h-[1.75rem] w-full text-center font-medium font-read text-[1.0625rem] leading-snug md:text-[1.125rem]",
          success ? "text-[#2f9e44]" : "text-ink-soft"
        )}
        data-testid="island-message"
      >
        {message}
      </p>
      {kind === "replay" ? (
        <>
          <button
            aria-label={c.start.value}
            className={ISLAND_BUTTON}
            disabled={off(!!replay && replay.ply > 0)}
            onClick={() => replay?.show(0)}
            type="button"
          >
            <span aria-hidden="true" className="i-hugeicons-previous" />
          </button>
          <button
            aria-label={c.prev.value}
            className={ISLAND_BUTTON}
            data-testid="island-prev"
            disabled={off(!!replay && replay.ply > 0)}
            onClick={() => replay?.show(replay.ply - 1)}
            type="button"
          >
            <span aria-hidden="true" className="i-hugeicons-arrow-left-01" />
          </button>
          <button
            className={cn(ISLAND_BUTTON, "min-w-[5.5rem]")}
            data-testid="island-play"
            disabled={off(!!replay && replay.ply < replay.total)}
            onClick={() => replay?.toggle()}
            type="button"
          >
            {replay?.playing ? c.pause : c.play}
          </button>
          <button
            aria-label={c.next.value}
            className={ISLAND_BUTTON}
            data-testid="island-next"
            disabled={off(!!replay && replay.ply < replay.total)}
            onClick={() => replay?.show(replay.ply + 1)}
            type="button"
          >
            <span aria-hidden="true" className="i-hugeicons-arrow-right-01" />
          </button>
          <button
            aria-label={c.end.value}
            className={ISLAND_BUTTON}
            disabled={off(!!replay && replay.ply < replay.total)}
            onClick={() => replay?.show(replay.total)}
            type="button"
          >
            <span aria-hidden="true" className="i-hugeicons-next" />
          </button>
        </>
      ) : (
        <>
          <button
            className={ISLAND_BUTTON}
            data-testid="island-reset"
            disabled={off(!!puzzle?.canReset)}
            onClick={() => puzzle?.reset()}
            type="button"
          >
            {c.again}
          </button>
          <button
            className={ISLAND_BUTTON}
            data-testid="island-answer"
            disabled={off(!!puzzle?.canAnswer)}
            onClick={() => puzzle?.answer()}
            type="button"
          >
            {c.showAnswer}
          </button>
        </>
      )}
      {ai !== false && (
        <div className="flex min-h-11 w-full justify-center">
          {ai && (
            <LocalizedLink
              className={cn(ISLAND_BUTTON, "text-crayon-blue")}
              data-testid="island-ai"
              rel={aiLinkRel(newTab)}
              search={aiSearch(ai.variant, ai.fen, ai.side)}
              to="/ai"
              {...(newTab && { target: "_blank" })}
            >
              {c.continueAi}
            </LocalizedLink>
          )}
        </div>
      )}
    </>
  );
}

/** The stand-in's message: what the live board says first. */
function useStartMessage(props: IslandProps): string {
  const c = useIntlayer("content-ui").island;
  if (props.mode.kind === "replay") return c.atStart.value;
  if (props.tapOnly) return c.hintTap.value;
  const side = c.sides[fenTurn(props.fen, props.variant)][props.variant].value;
  return `${c.yourMove({ side }).value} ${c.hintTap.value}`;
}

export function BoardIsland(props: IslandProps) {
  const ref = useRef<HTMLDivElement>(null);
  const loaded = useAfterLoad();
  const near = useInView(ref, "400px");
  const message = useStartMessage(props);
  const standIn = (
    <IslandFrame
      board={props.picture ?? <FigureImage alt={props.alt} id={props.figure} />}
      caption={props.caption}
      controls={
        <IslandControls
          ai={
            !props.noAi && {
              variant: props.variant,
              fen: props.fen,
              side: fenTurn(props.fen, props.variant),
            }
          }
          kind={props.mode.kind}
          message={message}
          newTab={props.newTab}
        />
      }
      figure={props.figure}
      width={props.width}
    />
  );
  return (
    <div className={cn("content-island")} ref={ref}>
      {loaded && near.seen ? (
        // (a board that fails keeps the diagram, not the page's error page)
        <WidgetBoundary fallback={standIn} name="board island">
          <Suspense fallback={standIn}>
            <LiveBoard {...props} active={near.now} />
          </Suspense>
        </WidgetBoundary>
      ) : (
        standIn
      )}
    </div>
  );
}

/** Shared presentation only. Each biography owns its words, positions and move list. */
import type { ChessPieceType, Move } from "@papergenerals/game";
import type { ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import { CHESS_START_FEN } from "@/content/checkmates/scholars-mate";
import type { Puzzle } from "@/content/types";
import { ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { ChessIcon } from "./piece-icons";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";
import { CAPTION, H3, H4, PROSE_SM, SUMMARY } from "./typography";

type Text = { value: string };

export function IllustratedIntro({
  alt,
  src,
  items,
}: {
  alt: string;
  src: string;
  items: readonly Text[];
}) {
  return (
    <div className="flow-root">
      <img
        alt={alt}
        className="float-right mb-2 ml-4 size-28 sm:size-[156px]"
        decoding="async"
        height={352}
        loading="lazy"
        src={src}
        width={352}
      />
      <Paragraphs items={items} />
    </div>
  );
}

export function PlayerNote({
  title,
  items,
}: {
  title: ReactNode;
  items: readonly Text[];
}) {
  return (
    <NoteBox title={title}>
      {items.map((p, i) => (
        <p className="mt-2" key={i}>
          <Rich text={p.value} />
        </p>
      ))}
    </NoteBox>
  );
}

export const CELL =
  "px-3 py-3 max-sm:block max-sm:px-0 max-sm:py-1 max-sm:before:mr-2 max-sm:before:font-cute max-sm:before:text-crayon-red max-sm:before:content-[attr(data-label)]";

const CARD_TONE = {
  yellow: "border-crayon-yellow-line bg-crayon-yellow-light/45",
  blue: "border-crayon-blue-line bg-crayon-blue-light/45",
  green: "border-crayon-green-line bg-crayon-green-light/45",
  red: "border-crayon-red/40 bg-crayon-red/8",
};

const BADGE_TONE = {
  yellow: "border-crayon-yellow-line bg-crayon-yellow-light",
  blue: "border-crayon-blue-line bg-crayon-blue-light",
  green: "border-crayon-green-line bg-crayon-green-light",
  red: "border-crayon-red/50 bg-crayon-red/12",
};

export function PlayerCard({
  card,
  title,
  words,
  compact,
  children,
  id,
}: {
  card: { tone: keyof typeof CARD_TONE; piece: ChessPieceType };
  title: string;
  words: { badge: Text; text: Text };
  compact?: boolean;
  children?: ReactNode;
  id?: string;
}) {
  return (
    <div
      className={`rounded-2xl border-2 border-dashed p-5 ${CARD_TONE[card.tone]}`}
      id={id}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden="true"
          className={`flex size-11 shrink-0 items-center justify-center rounded-full border-2 ${BADGE_TONE[card.tone]}`}
        >
          <span className="scale-90">
            <ChessIcon type={card.piece} />
          </span>
        </span>
        <div className="min-w-0">
          <h3 className={`${children ? H3 : H4} leading-snug`}>{title}</h3>
          <p
            className={`mt-0.5 font-cute text-[1rem] text-crayon-red ${compact ? "md:text-[1.05rem]" : "md:text-[1.1rem]"}`}
          >
            {words.badge.value}
          </p>
        </div>
      </div>
      <p className={`mt-3 ${PROSE_SM}`}>
        <Rich text={words.text.value} />
      </p>
      {children}
    </div>
  );
}

export function PlayerReplay({
  words,
  figure,
  moves,
  labels,
}: {
  words: {
    figureAlt: Text;
    figureCaption: Text;
    replayAlt: Text;
    replayCaption: ReactNode;
  };
  figure: string;
  moves: Move[];
  labels: string[];
}) {
  return (
    <>
      <ContentFigure
        alt={words.figureAlt.value}
        caption={words.figureCaption.value}
        id={figure}
      />
      <BoardIsland
        alt={words.replayAlt.value}
        caption={<p className={`mt-1 ${CAPTION}`}>{words.replayCaption}</p>}
        fen={CHESS_START_FEN}
        figure="chess-start"
        mode={{
          kind: "replay",
          moves,
          labels,
        }}
        variant="chess"
      />
    </>
  );
}

interface PlayerPuzzle extends Puzzle {
  figure: string;
  san: string;
  goal?: "mate" | "material" | "move";
}
interface PuzzleWords {
  title: Text;
  prompt: Text;
  intro: Text;
  alt: Text;
  hint: Text;
  answer: Text;
  praise?: Text;
}

export function PlayerPuzzles({
  words,
  puzzles,
}: {
  words: {
    heading: ReactNode;
    intro: Text;
    hintLabel: ReactNode;
    answerLabel: ReactNode;
    puzzles: Record<string, PuzzleWords>;
  };
  puzzles: readonly PlayerPuzzle[];
}) {
  const ui = useIntlayer("content-ui");
  return (
    <ArticleSection heading={words.heading} id="try-it">
      <Paragraphs items={[words.intro]} />
      {puzzles.map((puzzle) => {
        const w = words.puzzles[puzzle.id]!;
        return (
          <div className="mt-8" id={puzzle.id} key={puzzle.id}>
            <h3 className={H3}>{w.title.value}</h3>
            <p className="mt-1 font-cute text-[1.15rem] text-crayon-red">
              {w.prompt.value}
            </p>
            <Paragraphs items={[w.intro]} />
            <BoardIsland
              alt={w.alt.value}
              caption={
                <details className={`mt-1 ${PROSE_SM}`}>
                  <summary className={SUMMARY}>
                    {words.hintLabel} / {words.answerLabel}
                  </summary>
                  <p className="mt-1">
                    {words.hintLabel}
                    {ui.colon}
                    {w.hint.value}
                  </p>
                  <p className="mt-1">
                    {words.answerLabel}
                    {ui.colon}
                    <Rich text={w.answer.value} />
                  </p>
                </details>
              }
              fen={puzzle.fen}
              figure={puzzle.figure}
              mode={{
                kind: "puzzle",
                solution: puzzle.solution,
                answer: puzzle.san,
                ...(puzzle.goal && { goal: puzzle.goal }),
                ...(puzzle.goal === "move" && { praise: w.praise?.value }),
              }}
              variant="chess"
            />
          </div>
        );
      })}
    </ArticleSection>
  );
}

export function PlayerSources({
  words,
  sources,
}: {
  words: { heading: ReactNode; intro: Text };
  sources: readonly { url: string; label: string }[];
}) {
  return (
    <ArticleSection heading={words.heading} id="sources">
      <Paragraphs items={[words.intro]} />
      <ol className={`mt-4 list-decimal space-y-3 pl-6 ${PROSE_SM}`}>
        {sources.map((s) => (
          <li key={s.url} lang="en">
            <a
              className={`${LINK_CLASS} [overflow-wrap:anywhere]`}
              href={s.url}
              rel="noopener"
              target="_blank"
            >
              {s.label}
            </a>
          </li>
        ))}
      </ol>
    </ArticleSection>
  );
}

/**
 * /tactics/chess 国际象棋战术入门 and /tactics/chess/fork 双攻: each idea
 * with its picture, and 「试一试」 boards (lichess puzzles, CC0; win a
 * piece or mate). Positions: src/content/tactics/chess.ts; words:
 * tactics-chess.content.ts, tactics-fork.content.ts (docs/内容页开发.md).
 */
import type { ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import {
  FORK_FIGURES,
  FORK_KINDS,
  FORK_PUZZLES,
  TACTIC_FIGURES,
  TACTIC_IDS,
  TACTIC_PUZZLES,
  type TacticPuzzle,
} from "@/content/tactics/chess";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";
import { H3, META, PROSE_SM, SUMMARY } from "./typography";

/** A puzzle's board: hint and answer folded under it, and where it comes from. */
export function PuzzleBoard({
  puzzle,
  title,
  alt,
  hint,
  labels,
  answerNote,
}: {
  puzzle: TacticPuzzle;
  /** After the answer (another last move that also wins). */
  answerNote?: ReactNode;
  title: ReactNode;
  alt: string;
  hint: ReactNode;
  labels: {
    hint: ReactNode;
    answer: ReactNode;
    source: ReactNode;
    colon: ReactNode;
  };
}) {
  return (
    <div id={puzzle.id}>
      <h3 className={`mt-8 ${H3}`}>{title}</h3>
      <BoardIsland
        alt={alt}
        caption={
          <>
            <details className={`mt-1 ${PROSE_SM}`}>
              <summary className={SUMMARY}>
                {labels.hint} / {labels.answer}
              </summary>
              <p className="mt-1">
                {labels.hint}
                {labels.colon}
                {hint}
              </p>
              <p>
                {labels.answer}
                {labels.colon}
                <strong>{puzzle.answer}</strong>
                {answerNote}
              </p>
            </details>
            <p className={`mt-1 ${META}`}>
              <a
                className={LINK_CLASS}
                href={`https://lichess.org/training/${puzzle.ref}`}
                rel="noopener noreferrer"
                target="_blank"
              >
                {labels.source} #{puzzle.ref}
              </a>
            </p>
          </>
        }
        fen={puzzle.fen}
        figure={puzzle.id}
        mode={{
          kind: "puzzle",
          solution: puzzle.solution,
          answer: puzzle.answer,
          goal: puzzle.goal,
        }}
        variant="chess"
      />
    </div>
  );
}

export function TacticsChessPage() {
  const c = useIntlayer("tactics-chess-page");
  const ui = useIntlayer("content-ui");
  const tactics = TACTIC_IDS.map((id, i) => ({ id, text: c.tactics[i]! }));
  const toc = [
    { id: "basics", label: c.intro.heading.value },
    ...tactics.map(({ id, text }) => ({ id, label: text.name.value })),
    { id: "find", label: c.find.heading.value },
    { id: "practice", label: c.practice.heading.value },
    { id: "next", label: c.next.heading.value },
  ];
  const labels = {
    hint: c.hintLabel,
    answer: c.answerLabel,
    source: c.sourceLabel,
    colon: ui.colon,
  };
  return (
    <ArticleLayout
      byline="stockfish"
      about={[gameThing("chess")]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={TACTIC_IDS.map((id) => TACTIC_FIGURES[id].id)}
      lead={<Rich text={c.lead.value} />}
      path="/tactics/chess"
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.intro.heading} id="basics">
        <Paragraphs items={c.intro.paragraphs} />
      </ArticleSection>
      {tactics.map(({ id, text }, i) => {
        const puzzle = TACTIC_PUZZLES[id];
        return (
          <ArticleSection
            heading={
              <>
                <span className="mr-2 text-crayon-red">{i + 1}.</span>
                {text.name}
                <span className="ml-3 font-cute text-[0.55em] text-pencil">
                  {text.other}
                </span>
              </>
            }
            id={id}
            key={id}
          >
            <Paragraphs items={text.paragraphs.slice(0, 1)} />
            <ContentFigure
              alt={text.figureAlt.value}
              caption={text.name}
              id={TACTIC_FIGURES[id].id}
            />
            <Paragraphs items={text.paragraphs.slice(1)} />
            <NoteBox title={c.spotLabel} tone="blue">
              <p className="mt-1">
                <Rich text={text.spot.value} />
              </p>
            </NoteBox>
            <PuzzleBoard
              alt={text.tryAlt.value}
              answerNote={id === "double-check" ? c.alsoMate : undefined}
              hint={text.tryHint}
              labels={labels}
              puzzle={puzzle}
              title={
                <>
                  {c.tryLabel} ·{" "}
                  {puzzle.goal === "mate" ? c.promptMate : c.promptPiece}
                </>
              }
            />
          </ArticleSection>
        );
      })}
      <ArticleSection heading={c.find.heading} id="find">
        <Paragraphs items={c.find.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.practice.heading} id="practice">
        <Paragraphs items={c.practice.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}

export function TacticsForkPage() {
  const c = useIntlayer("tactics-fork-page");
  const ui = useIntlayer("content-ui");
  const kinds = FORK_KINDS.map((id, i) => ({ id, text: c.kinds[i]! }));
  const toc = [
    { id: "what", label: c.what.heading.value },
    ...kinds.map(({ id, text }) => ({ id, label: text.heading.value })),
    { id: "others", label: c.others.heading.value },
    { id: "defend", label: c.defend.heading.value },
    { id: "puzzles", label: c.puzzlesHeading.value },
    { id: "next", label: c.next.heading.value },
  ];
  const labels = {
    hint: c.hintLabel,
    answer: c.answerLabel,
    source: c.sourceLabel,
    colon: ui.colon,
  };
  return (
    <ArticleLayout
      byline="stockfish"
      about={[gameThing("chess")]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
        { name: ui.crumbs.tactics.value, path: "/tactics/chess" },
      ]}
      description={c.meta.description.value}
      figures={FORK_KINDS.map((k) => FORK_FIGURES[k].id)}
      lead={<Rich text={c.lead.value} />}
      path="/tactics/chess/fork"
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.what.heading} id="what">
        <Paragraphs items={c.what.paragraphs} />
      </ArticleSection>
      {kinds.map(({ id, text }) => (
        <ArticleSection heading={text.heading} id={id} key={id}>
          <Paragraphs items={text.paragraphs.slice(0, 1)} />
          <ContentFigure
            alt={text.figureAlt.value}
            caption={text.heading}
            id={FORK_FIGURES[id].id}
          />
          <Paragraphs items={text.paragraphs.slice(1)} />
        </ArticleSection>
      ))}
      <ArticleSection heading={c.others.heading} id="others">
        <Paragraphs items={c.others.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.defend.heading} id="defend">
        <ul className="mt-2 list-disc pl-6">
          {c.defend.paragraphs.map((p, i) => (
            <li key={i}>
              <Paragraphs items={[p]} />
            </li>
          ))}
        </ul>
      </ArticleSection>
      <ArticleSection heading={c.puzzlesHeading} id="puzzles">
        <Paragraphs items={[c.puzzlesIntro]} />
        {FORK_PUZZLES.map((p, i) => {
          const text = c.puzzles[i]!;
          return (
            <PuzzleBoard
              alt={text.alt.value}
              hint={text.hint}
              key={p.id}
              labels={labels}
              puzzle={p}
              title={
                <>
                  {i + 1}. {text.title} · {c.prompt}
                </>
              }
            />
          );
        })}
      </ArticleSection>
      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}

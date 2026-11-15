/**
 * /checkmates/chess 国际象棋基本杀法: ten patterns, each with its picture
 * (the puzzle's mate in a mirror), a few sentences, a common mistake and a
 * 「试一试」 board, then checkmate vs stalemate (two pictures and a puzzle
 * where every quiet move stalemates). Same frame as /checkmates/xiangqi
 * (checkmates-page.tsx). Positions: src/content/checkmates/chess.ts; the
 * answers are written in the data (SAN), so the page never loads chess.js.
 */
import type { ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import {
  CHESS_MATES,
  STALEMATE_FIGURES,
  STALEMATE_PUZZLE,
} from "@/content/checkmates/chess";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { Paragraphs, Rich } from "./rich-text";
import { H3, PROSE, PROSE_SM, SUMMARY } from "./typography";

/** 「提示 / 答案」 folded under a puzzle. */
function HintAnswer({ hint, answer }: { hint: ReactNode; answer: string }) {
  const c = useIntlayer("checkmates-chess-page");
  const ui = useIntlayer("content-ui");
  return (
    <details className={`mt-1 ${PROSE_SM}`}>
      <summary className={SUMMARY}>
        {c.hintLabel} / {c.answerLabel}
      </summary>
      <p className="mt-1">
        {c.hintLabel}
        {ui.colon}
        {hint}
      </p>
      <p>
        {c.answerLabel}
        {ui.colon}
        <strong>{answer}</strong>
      </p>
    </details>
  );
}

export function CheckmatesChessPage() {
  const c = useIntlayer("checkmates-chess-page");
  const ui = useIntlayer("content-ui");
  const patterns = CHESS_MATES.map((m, i) => ({
    mate: m,
    text: c.patterns[i]!,
  }));
  const [mateFigure, stalemateFigure] = STALEMATE_FIGURES;
  const s = c.stalemate;
  const toc = [
    { id: "basics", label: c.intro.heading.value },
    ...patterns.map(({ mate, text }) => ({
      id: mate.id,
      label: text.name.value,
    })),
    { id: "stalemate", label: s.heading.value },
    { id: "spot", label: c.spot.heading.value },
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: "next", label: c.next.heading.value },
  ];
  return (
    <ArticleLayout
      about={[gameThing("chess")]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={[
        ...CHESS_MATES.map((m) => m.id),
        ...STALEMATE_FIGURES.map((f) => f.id),
      ]}
      lead={<Rich text={c.lead.value} />}
      path="/checkmates/chess"
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.intro.heading} id="basics">
        <Paragraphs items={c.intro.paragraphs} />
      </ArticleSection>
      {patterns.map(({ mate, text }, i) => (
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
          id={mate.id}
          key={mate.id}
        >
          <ContentFigure
            alt={text.figureAlt.value}
            caption={text.name}
            id={mate.id}
          />
          <Paragraphs items={text.paragraphs} />
          <NoteBox title={c.mistakeLabel} tone="blue">
            <p className="mt-1">
              <Rich text={text.mistake.value} />
            </p>
          </NoteBox>
          <h3 className={`mt-8 ${H3}`}>
            {c.tryLabel} · {c.prompt}
          </h3>
          <BoardIsland
            alt={text.tryAlt.value}
            caption={<HintAnswer answer={mate.san} hint={text.tryHint} />}
            fen={mate.fen}
            figure={`${mate.id}-try`}
            mode={{
              kind: "puzzle",
              solution: [mate.solution],
              answer: mate.san,
            }}
            variant="chess"
          />
        </ArticleSection>
      ))}
      <ArticleSection heading={s.heading} id="stalemate">
        <Paragraphs items={s.paragraphs.slice(0, 2)} />
        <div className="content-wide mt-2 grid gap-x-8 sm:grid-cols-2">
          <ContentFigure
            alt={s.mateAlt.value}
            caption={s.mateCaption}
            id={mateFigure!.id}
          />
          <ContentFigure
            alt={s.stalemateAlt.value}
            caption={s.stalemateCaption}
            id={stalemateFigure!.id}
          />
        </div>
        <Paragraphs items={s.paragraphs.slice(2)} />
        <h3 className={`mt-8 ${H3}`}>{s.tryHeading}</h3>
        <p className={`mt-3 ${PROSE}`}>{s.tryIntro}</p>
        <BoardIsland
          alt={s.tryAlt.value}
          caption={
            <HintAnswer answer={STALEMATE_PUZZLE.san} hint={s.tryHint} />
          }
          fen={STALEMATE_PUZZLE.fen}
          figure={STALEMATE_PUZZLE.id}
          mode={{
            kind: "puzzle",
            solution: STALEMATE_PUZZLE.solution,
            answer: STALEMATE_PUZZLE.san,
          }}
          variant="chess"
        />
      </ArticleSection>
      <ArticleSection heading={c.spot.heading} id="spot">
        <Paragraphs items={c.spot.paragraphs} />
      </ArticleSection>
      <QuickAnswers items={c.quick} />
      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}

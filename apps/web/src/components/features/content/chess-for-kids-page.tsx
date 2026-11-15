/**
 * /chess-for-kids 少儿国际象棋入门: the chess twin of /xiangqi-for-kids —
 * age, the lesson order, a mate-in-one 「试一试」 board, practising
 * together, the computer and family rooms, where kids get stuck, a
 * learning path. Server-rendered (docs/内容页开发.md).
 */
import { useIntlayer } from "react-intlayer";
import { CHESS_KIDS_PUZZLE } from "@/content/chess-kids";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { Paragraphs, Rich } from "./rich-text";
import { H3, PROSE, PROSE_SM, SUMMARY } from "./typography";

const TRY = `${CHESS_KIDS_PUZZLE.id}-try`;

export function ChessForKidsPage() {
  const c = useIntlayer("chess-for-kids-page");
  const ui = useIntlayer("content-ui");
  const p = CHESS_KIDS_PUZZLE;
  const toc = [
    { id: "age", label: c.age.heading.value },
    { id: "order", label: c.order.heading.value },
    { id: "try", label: c.puzzle.heading.value },
    ...c.sections.map((s) => ({ id: String(s.id), label: s.heading.value })),
    { id: "trouble", label: c.trouble.heading.value },
    { id: "path", label: c.path.heading.value },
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
      figures={["chess-start", TRY]}
      lead={<Rich text={c.lead.value} />}
      path="/chess-for-kids"
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.age.heading} id="age">
        <Paragraphs items={c.age.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.order.heading} id="order">
        <ContentFigure
          alt={c.startFigure.alt.value}
          caption={c.startFigure.caption}
          id="chess-start"
        />
        <Paragraphs items={[c.order.intro]} />
        <ol
          className={`mt-3 list-decimal space-y-2 pl-6 marker:font-cute marker:text-crayon-red ${PROSE}`}
        >
          {c.order.steps.map((step, i) => (
            <li key={i}>
              <Rich text={step.value} />
            </li>
          ))}
        </ol>
        <Paragraphs items={[c.order.after]} />
      </ArticleSection>
      <ArticleSection heading={c.puzzle.heading} id="try">
        <Paragraphs items={[c.puzzle.intro]} />
        <h3 className={`mt-6 ${H3}`}>
          {ui.island.tryTitle} · {c.puzzle.prompt}
        </h3>
        <BoardIsland
          alt={c.puzzle.alt.value}
          caption={
            <details className={`mt-1 ${PROSE_SM}`}>
              <summary className={SUMMARY}>
                {c.puzzle.hintLabel} / {c.puzzle.answerLabel}
              </summary>
              <p className="mt-1">
                {c.puzzle.hintLabel}
                {ui.colon}
                {c.puzzle.hint}
              </p>
              <p>
                {c.puzzle.answerLabel}
                {ui.colon}
                <strong>{p.san}</strong>
              </p>
            </details>
          }
          fen={p.fen}
          figure={TRY}
          mode={{ kind: "puzzle", solution: p.solution, answer: p.san }}
          variant="chess"
        />
        <Paragraphs items={[c.puzzle.more]} />
      </ArticleSection>
      {c.sections.map((s) => (
        <ArticleSection
          heading={s.heading}
          id={String(s.id)}
          key={String(s.id)}
        >
          <Paragraphs items={s.paragraphs} />
        </ArticleSection>
      ))}
      <ArticleSection heading={c.trouble.heading} id="trouble">
        {c.trouble.items.map((item, i) => (
          <NoteBox
            key={i}
            title={item.problem}
            tone={i % 2 ? "yellow" : "blue"}
          >
            <p className="mt-1">
              <Rich text={item.fix.value} />
            </p>
          </NoteBox>
        ))}
      </ArticleSection>
      <ArticleSection heading={c.path.heading} id="path">
        <Paragraphs items={[c.path.intro]} />
        <ol
          className={`mt-3 list-decimal space-y-2 pl-6 marker:font-cute marker:text-crayon-red ${PROSE}`}
        >
          {c.path.steps.map((step, i) => (
            <li key={i}>
              <Rich text={step.value} />
            </li>
          ))}
        </ol>
      </ArticleSection>
      <QuickAnswers items={c.quick} />
      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}

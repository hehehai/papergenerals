/**
 * /xiangqi-for-kids 少儿象棋入门: a guide for parents and teachers — age,
 * the lesson order, a mate-in-one 「试一试」 board (the Double Chariots
 * puzzle of /checkmates/xiangqi), practising together, the computer and
 * family rooms, common troubles. Server-rendered (docs/内容页开发.md).
 */
import { boardFromFen, notation, wxfNotation } from "@papergenerals/game";
import { useIntlayer, useLocale } from "react-intlayer";
import { XIANGQI_MATES } from "@/content/checkmates/xiangqi";
import { KIDS_PUZZLE } from "@/content/kids";
import { toLocale } from "@/lib/i18n";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { Paragraphs, Rich } from "./rich-text";
import { H3, PROSE, PROSE_SM, SUMMARY } from "./typography";

export function XiangqiForKidsPage() {
  const c = useIntlayer("xiangqi-for-kids-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const mate = XIANGQI_MATES.find((m) => m.id === KIDS_PUZZLE)!;
  const { board } = boardFromFen(mate.fen);
  const answer =
    locale === "en"
      ? wxfNotation(board, mate.solution)
      : notation(board, mate.solution);
  const toc = [
    { id: "age", label: c.age.heading.value },
    { id: "order", label: c.order.heading.value },
    { id: "try", label: c.puzzle.heading.value },
    ...c.sections.map((s) => ({ id: String(s.id), label: s.heading.value })),
    { id: "trouble", label: c.trouble.heading.value },
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: "next", label: c.next.heading.value },
  ];
  return (
    <ArticleLayout
      about={[gameThing("xiangqi")]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={["xiangqi-start", `${KIDS_PUZZLE}-try`]}
      lead={<Rich text={c.lead.value} />}
      path="/xiangqi-for-kids"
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
          id="xiangqi-start"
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
                <strong>{answer}</strong>
              </p>
            </details>
          }
          fen={mate.fen}
          figure={`${KIDS_PUZZLE}-try`}
          mode={{ kind: "puzzle", solution: [mate.solution], answer }}
          variant="xiangqi"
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
      <QuickAnswers items={c.quick} />
      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}

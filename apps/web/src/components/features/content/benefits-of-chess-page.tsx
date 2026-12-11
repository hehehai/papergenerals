/**
 * /benefits-of-chess 下棋对孩子的好处 (第四批 C, project threads/51.md):
 * what the studies say about intelligence and maths, the three groups of
 * claims (research / experience / no evidence), xiangqi, downsides, tips,
 * two first puzzles (borrowed from the checkmate pages), quick answers and
 * the full list of sources. Server-rendered (docs/内容页开发.md). Words:
 * benefits-of-chess.content.ts; studies: src/content/benefits.ts.
 */
import { boardFromFen, notation, wxfNotation } from "@papergenerals/game";
import { useIntlayer, useLocale } from "react-intlayer";
import {
  benefitsChessMate,
  benefitsXiangqiMate,
  doiUrl,
  STUDIES,
} from "@/content/benefits";
import { toLocale } from "@/lib/i18n";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";
import { H3, PROSE, PROSE_SM, SUMMARY } from "./typography";

const PATH = "/benefits-of-chess";

export function BenefitsOfChessPage() {
  const c = useIntlayer("benefits-of-chess-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const chess = benefitsChessMate();
  const xq = benefitsXiangqiMate();
  const xqBoard = boardFromFen(xq.fen).board;
  const xqAnswer =
    locale === "zh"
      ? notation(xqBoard, xq.solution)
      : wxfNotation(xqBoard, xq.solution);
  const p = c.puzzles;
  const puzzles = [
    {
      key: "chess",
      variant: "chess" as const,
      fen: chess.fen,
      solution: chess.solution,
      answer: chess.san,
      figure: `${chess.id}-try`,
      words: p.chess,
    },
    {
      key: "xiangqi",
      variant: "xiangqi" as const,
      fen: xq.fen,
      solution: xq.solution,
      answer: xqAnswer,
      figure: `${xq.id}-try`,
      words: p.xiangqi,
    },
  ];
  const toc = [
    { id: "smarter", label: c.smarter.heading.value },
    { id: "math", label: c.math.heading.value },
    { id: "evidence", label: c.evidence.heading.value },
    { id: "xiangqi", label: c.xiangqi.heading.value },
    { id: "downsides", label: c.downsides.heading.value },
    { id: "tips", label: c.tips.heading.value },
    { id: "try", label: p.heading.value },
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: "sources", label: c.sources.heading.value },
    { id: "next", label: c.next.heading.value },
  ];
  return (
    <ArticleLayout
      about={[gameThing("chess"), gameThing("xiangqi")]}
      byline="research"
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={puzzles.map((x) => x.figure)}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.smarter.heading} id="smarter">
        <Paragraphs items={c.smarter.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.math.heading} id="math">
        <Paragraphs items={c.math.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.evidence.heading} id="evidence">
        <Paragraphs items={[c.evidence.intro]} />
        {c.evidence.groups.map((g, i) => (
          <NoteBox
            key={String(g.id)}
            title={g.title}
            tone={i === 1 ? "yellow" : "blue"}
          >
            <ul className="mt-2 list-disc space-y-2 pl-5">
              {g.items.map((item, j) => (
                <li key={j}>
                  <Rich text={item.value} />
                </li>
              ))}
            </ul>
          </NoteBox>
        ))}
      </ArticleSection>
      <ArticleSection heading={c.xiangqi.heading} id="xiangqi">
        <Paragraphs items={c.xiangqi.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.downsides.heading} id="downsides">
        <Paragraphs items={c.downsides.paragraphs} />
      </ArticleSection>
      <ArticleSection heading={c.tips.heading} id="tips">
        <Paragraphs items={[c.tips.intro]} />
        <ul
          className={`mt-3 list-disc space-y-2 pl-6 marker:text-crayon-red ${PROSE}`}
        >
          {c.tips.items.map((item, i) => (
            <li key={i}>
              <Rich text={item.value} />
            </li>
          ))}
        </ul>
      </ArticleSection>
      <ArticleSection heading={p.heading} id="try">
        <Paragraphs items={[p.intro]} />
        {puzzles.map((x) => (
          <div key={x.key}>
            <h3 className={`mt-10 ${H3}`}>
              {ui.island.tryTitle} · {x.words.prompt}
            </h3>
            <BoardIsland
              alt={x.words.alt.value}
              caption={
                <details className={`mt-1 ${PROSE_SM}`}>
                  <summary className={SUMMARY}>
                    {p.hintLabel} / {p.answerLabel}
                  </summary>
                  <p className="mt-1">
                    {p.hintLabel}
                    {ui.colon}
                    {x.words.hint}
                  </p>
                  <p>
                    {p.answerLabel}
                    {ui.colon}
                    <strong>{x.answer}</strong>
                  </p>
                </details>
              }
              fen={x.fen}
              figure={x.figure}
              mode={{
                kind: "puzzle",
                solution: [x.solution],
                answer: x.answer,
              }}
              variant={x.variant}
            />
            <Paragraphs items={[x.words.more]} />
          </div>
        ))}
      </ArticleSection>
      <QuickAnswers items={c.quick} />
      <ArticleSection heading={c.sources.heading} id="sources">
        <Paragraphs items={[c.sources.intro]} />
        <ol className={`mt-4 list-decimal space-y-3 pl-6 ${PROSE_SM}`}>
          {STUDIES.map((s) => (
            <li id={s.id} key={s.id} lang="en">
              {s.reference}{" "}
              <a
                className={`${LINK_CLASS} [overflow-wrap:anywhere]`}
                href={doiUrl(s.doi)}
                rel="noopener"
                target="_blank"
              >
                doi:{s.doi}
              </a>
            </li>
          ))}
        </ol>
      </ArticleSection>
      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}

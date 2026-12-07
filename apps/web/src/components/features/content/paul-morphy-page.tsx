/**
 * /players/paul-morphy 保罗·莫菲：现代国际象棋开局法则之父 (project threads/92.md),
 * for children learning chess, parents, and beginners: why a player whose
 * serious career lasted under two years became the father of modern opening
 * principles, his New Orleans childhood and 1858 European tour, three golden
 * opening rules with hand-drawn board diagrams, a full 28-move replay of Louis
 * Paulsen vs. Paul Morphy (1857, 17...Qxf3!!), two Stockfish-verified 「试一试」
 * puzzles, quick answers, and verified sources.
 * Server-rendered (docs/内容页开发.md). Words: paul-morphy.content.ts;
 * data: src/content/players/paul-morphy.ts.
 */
import { useIntlayer } from "react-intlayer";
import { CHESS_START_FEN as START_FEN } from "@/content/checkmates/scholars-mate";
import {
  MORPHY_PUZZLES,
  MORPHY_SOURCES,
  MORPHY_TIMELINE_IDS,
  OPENING_PRINCIPLES,
  type OpeningPrinciple,
  PAULSEN_MORPHY_GAME,
  PAULSEN_QXF3_FIGURE,
  paulsenMorphyMoves,
} from "@/content/players/paul-morphy";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { ChessIcon } from "./piece-icons";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";
import { CAPTION, H3, H4, PROSE_SM, SUMMARY } from "./typography";

const PATH = "/players/paul-morphy";

const CELL =
  "px-3 py-3 max-sm:block max-sm:px-0 max-sm:py-1 max-sm:before:mr-2 max-sm:before:font-cute max-sm:before:text-crayon-red max-sm:before:content-[attr(data-label)]";

const CARD_TONE: Record<OpeningPrinciple["tone"], string> = {
  yellow: "border-crayon-yellow-line bg-crayon-yellow-light/45",
  blue: "border-crayon-blue-line bg-crayon-blue-light/45",
  green: "border-crayon-green-line bg-crayon-green-light/45",
};

const BADGE_TONE: Record<OpeningPrinciple["tone"], string> = {
  yellow: "border-crayon-yellow-line bg-crayon-yellow-light",
  blue: "border-crayon-blue-line bg-crayon-blue-light",
  green: "border-crayon-green-line bg-crayon-green-light",
};

export function PaulMorphyPage() {
  const c = useIntlayer("paul-morphy-page");
  const ui = useIntlayer("content-ui");

  const timelineRows = c.story.rows as unknown as Record<
    string,
    {
      year: { value: string };
      event: { value: string };
      detail: { value: string };
    }
  >;
  const principleItems = c.principles.items as unknown as Record<
    string,
    {
      title: { value: string };
      badge: { value: string };
      text: { value: string };
      alt: { value: string };
      caption: { value: string };
    }
  >;
  const puzzleWords = c.tryIt.puzzles as unknown as Record<
    string,
    {
      title: { value: string };
      prompt: { value: string };
      intro: { value: string };
      alt: { value: string };
      hint: { value: string };
      answer: { value: string };
      praise: { value: string };
    }
  >;

  const toc = [
    { id: "who-was-morphy", label: c.story.heading.value },
    { id: "opening-principles", label: c.principles.heading.value },
    { id: "paulsen-game", label: c.game.heading.value },
    { id: "try-it", label: c.tryIt.heading.value },
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: "sources", label: c.sources.heading.value },
    { id: "next", label: c.next.heading.value },
  ];

  return (
    <ArticleLayout
      about={[gameThing("chess")]}
      byline="historyStockfish"
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={[
        ...OPENING_PRINCIPLES.map((p) => p.figure),
        PAULSEN_QXF3_FIGURE.id,
        ...MORPHY_PUZZLES.map((p) => p.figure),
      ]}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.story.heading} id="who-was-morphy">
        <div className="flow-root">
          <img
            alt={c.art.ship.value}
            className="float-right mb-2 ml-4 size-28 sm:size-[156px]"
            decoding="async"
            height={352}
            loading="lazy"
            src="/images/content/player-morphy-ship.webp"
            width={352}
          />
          <Paragraphs items={c.story.paragraphs} />
        </div>
        <div className="content-wide mt-6">
          <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
            <thead className="max-sm:sr-only">
              <tr className={H4}>
                <th
                  className="w-[14%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.story.columns.year}
                </th>
                <th
                  className="w-[26%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.story.columns.event}
                </th>
                <th
                  className="border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.story.columns.detail}
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {MORPHY_TIMELINE_IDS.map((id) => {
                const row = timelineRows[id]!;
                return (
                  <tr
                    className="border-[rgb(47_43_58/0.15)] border-b last:border-b-0 max-sm:mb-4 max-sm:block max-sm:rounded-2xl max-sm:border-2 max-sm:border-[rgb(47_43_58/0.2)] max-sm:border-dashed max-sm:p-4"
                    key={id}
                  >
                    <td
                      className={`${CELL} font-cute text-crayon-red`}
                      data-label={c.story.columns.year.value}
                    >
                      {row.year.value}
                    </td>
                    <td
                      className={`${CELL} font-medium`}
                      data-label={c.story.columns.event.value}
                    >
                      {row.event.value}
                    </td>
                    <td
                      className={CELL}
                      data-label={c.story.columns.detail.value}
                    >
                      <Rich text={row.detail.value} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <NoteBox title={c.story.laterTitle.value}>
          {c.story.laterNote.map((p, i) => (
            <p className="mt-2" key={i}>
              <Rich text={p.value} />
            </p>
          ))}
        </NoteBox>
      </ArticleSection>

      <ArticleSection heading={c.principles.heading} id="opening-principles">
        <div className="flow-root">
          <img
            alt={c.art.opening.value}
            className="float-right mb-2 ml-4 size-28 sm:size-[156px]"
            decoding="async"
            height={352}
            loading="lazy"
            src="/images/content/player-morphy-opening.webp"
            width={352}
          />
          <Paragraphs items={c.principles.intro} />
        </div>
        <div className="mt-6 space-y-8">
          {OPENING_PRINCIPLES.map((rule) => {
            const item = principleItems[rule.id]!;
            return (
              <div
                className={`rounded-2xl border-2 border-dashed p-5 ${CARD_TONE[rule.tone]}`}
                id={`rule-${rule.id}`}
                key={rule.id}
              >
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={`flex size-11 shrink-0 items-center justify-center rounded-full border-2 ${BADGE_TONE[rule.tone]}`}
                  >
                    <span className="scale-90">
                      <ChessIcon type={rule.piece} />
                    </span>
                  </span>
                  <div className="min-w-0">
                    <h3 className={`${H3} leading-snug`}>{item.title.value}</h3>
                    <p className="mt-0.5 font-cute text-[1rem] text-crayon-red md:text-[1.1rem]">
                      {item.badge.value}
                    </p>
                  </div>
                </div>
                <p className={`mt-3 ${PROSE_SM}`}>
                  <Rich text={item.text.value} />
                </p>
                <div className="mt-4">
                  <ContentFigure
                    alt={item.alt.value}
                    caption={item.caption.value}
                    id={rule.figure}
                  />
                </div>
              </div>
            );
          })}
        </div>
        <NoteBox title={c.principles.operaBoxTitle.value}>
          <p className="mt-2">
            <Rich text={c.principles.operaBoxText.value} />
          </p>
        </NoteBox>
      </ArticleSection>

      <ArticleSection heading={c.game.heading} id="paulsen-game">
        <div className="flow-root">
          <img
            alt={c.art.opera.value}
            className="float-right mb-2 ml-4 size-28 sm:size-[156px]"
            decoding="async"
            height={352}
            loading="lazy"
            src="/images/content/player-morphy-opera.webp"
            width={352}
          />
          <Paragraphs items={c.game.paragraphs} />
        </div>
        <ContentFigure
          alt={c.game.figureAlt.value}
          caption={c.game.figureCaption.value}
          id={PAULSEN_QXF3_FIGURE.id}
        />
        <BoardIsland
          alt={c.game.replayAlt.value}
          caption={<p className={`mt-1 ${CAPTION}`}>{c.game.replayCaption}</p>}
          fen={START_FEN}
          figure="chess-start"
          mode={{
            kind: "replay",
            moves: paulsenMorphyMoves(),
            labels: PAULSEN_MORPHY_GAME.san,
          }}
          variant="chess"
        />
        <Paragraphs items={c.game.after} />
      </ArticleSection>

      <ArticleSection heading={c.tryIt.heading} id="try-it">
        <Paragraphs items={[c.tryIt.intro]} />
        {MORPHY_PUZZLES.map((puzzle) => {
          const w = puzzleWords[puzzle.id]!;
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
                      {c.tryIt.hintLabel} / {c.tryIt.answerLabel}
                    </summary>
                    <p className="mt-1">
                      {c.tryIt.hintLabel}
                      {ui.colon}
                      {w.hint.value}
                    </p>
                    <p className="mt-1">
                      {c.tryIt.answerLabel}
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
                  ...(puzzle.goal === "move" && { praise: w.praise.value }),
                }}
                variant="chess"
              />
            </div>
          );
        })}
      </ArticleSection>

      <QuickAnswers items={c.quick} />

      <ArticleSection heading={c.sources.heading} id="sources">
        <Paragraphs items={[c.sources.intro]} />
        <ol className={`mt-4 list-decimal space-y-3 pl-6 ${PROSE_SM}`}>
          {MORPHY_SOURCES.map((s) => (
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

      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}

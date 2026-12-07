/**
 * /players/mikhail-tal 米哈伊尔·塔尔：「里加魔术师」与弃子攻杀艺术
 * (project threads/93.md), for kids learning chess, parents, and beginners:
 * who Mikhail Tal was, why he was called the Magician from Riga, career
 * milestones (1936–1992, 1960 World Champion at 23, 95-game unbeaten streak),
 * real vs. tactical sacrifices (with Botvinnik–Tal 1960 Game 6 21...Nf4
 * diagram), a 26-move replay of Tal vs. Smyslov (1959 Candidates) with
 * 19.Qxf7!!, two Stockfish-verified 「试一试」 puzzles, two common beginner
 * pitfalls, quick answers, and verified sources.
 * Server-rendered (docs/内容页开发.md). Words: mikhail-tal.content.ts;
 * data: src/content/players/mikhail-tal.ts.
 */
import { useIntlayer } from "react-intlayer";
import { CHESS_START_FEN as START_FEN } from "@/content/checkmates/scholars-mate";
import {
  BOTVINNIK_TAL_NF4_FIGURE,
  SACRIFICE_ROW_IDS,
  TAL_MILESTONE_IDS,
  TAL_PITFALL_CARDS,
  TAL_PUZZLES,
  TAL_SMYSLOV_GAME,
  TAL_SMYSLOV_QXF7_FIGURE,
  TAL_SOURCES,
  type TalPitfallCard,
  talSmyslovMoves,
} from "@/content/players/mikhail-tal";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { ChessIcon } from "./piece-icons";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";
import { CAPTION, H3, H4, PROSE_SM, SUMMARY } from "./typography";

const PATH = "/players/mikhail-tal";

const CELL =
  "px-3 py-3 max-sm:block max-sm:px-0 max-sm:py-1 max-sm:before:mr-2 max-sm:before:font-cute max-sm:before:text-crayon-red max-sm:before:content-[attr(data-label)]";

const CARD_TONE: Record<TalPitfallCard["tone"], string> = {
  red: "border-crayon-red/40 bg-crayon-red/8",
  blue: "border-crayon-blue-line bg-crayon-blue-light/45",
};

const BADGE_TONE: Record<TalPitfallCard["tone"], string> = {
  red: "border-crayon-red/50 bg-crayon-red/12",
  blue: "border-crayon-blue-line bg-crayon-blue-light",
};

export function MikhailTalPage() {
  const c = useIntlayer("mikhail-tal-page");
  const ui = useIntlayer("content-ui");

  const milestoneRows = c.story.rows as unknown as Record<
    string,
    {
      year: { value: string };
      event: { value: string };
      note: { value: string };
    }
  >;
  const sacrificeRows = c.sacrifices.rows as unknown as Record<
    string,
    {
      aspect: { value: string };
      tactical: { value: string };
      real: { value: string };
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
    }
  >;
  const pitfallItems = c.pitfalls.items as unknown as Record<
    string,
    {
      title: { value: string };
      badge: { value: string };
      text: { value: string };
    }
  >;

  const toc = [
    { id: "who-was-tal", label: c.story.heading.value },
    { id: "why-sacrifices", label: c.sacrifices.heading.value },
    { id: "famous-game", label: c.game.heading.value },
    { id: "try-it", label: c.tryIt.heading.value },
    { id: "pitfalls", label: c.pitfalls.heading.value },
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
        BOTVINNIK_TAL_NF4_FIGURE.id,
        TAL_SMYSLOV_QXF7_FIGURE.id,
        ...TAL_PUZZLES.map((p) => p.figure),
      ]}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.story.heading} id="who-was-tal">
        <div className="flow-root">
          <img
            alt={c.art.hat.value}
            className="float-right mb-2 ml-4 size-28 sm:size-[156px]"
            decoding="async"
            height={352}
            loading="lazy"
            src="/images/content/player-tal-hat.webp"
            width={352}
          />
          <Paragraphs items={c.story.paragraphs} />
        </div>
        <div className="content-wide mt-6">
          <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
            <thead className="max-sm:sr-only">
              <tr className={H4}>
                <th
                  className="w-[16%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.story.columns.year}
                </th>
                <th
                  className="w-[30%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.story.columns.event}
                </th>
                <th
                  className="border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.story.columns.note}
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {TAL_MILESTONE_IDS.map((id) => {
                const row = milestoneRows[id]!;
                return (
                  <tr
                    className="border-[rgb(47_43_58/0.16)] border-b max-sm:block max-sm:py-3"
                    key={id}
                  >
                    <td
                      className={CELL}
                      data-label={c.story.columns.year.value}
                    >
                      <strong>{row.year.value}</strong>
                    </td>
                    <td
                      className={CELL}
                      data-label={c.story.columns.event.value}
                    >
                      {row.event.value}
                    </td>
                    <td
                      className={CELL}
                      data-label={c.story.columns.note.value}
                    >
                      <Rich text={row.note.value} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <NoteBox title={c.story.quoteTitle.value}>
          {c.story.quoteNote.map((p, i) => (
            <p className="mt-2" key={i}>
              <Rich text={p.value} />
            </p>
          ))}
        </NoteBox>
      </ArticleSection>

      <ArticleSection heading={c.sacrifices.heading} id="why-sacrifices">
        <div className="flow-root">
          <img
            alt={c.art.forest.value}
            className="float-right mb-2 ml-4 size-28 sm:size-[156px]"
            decoding="async"
            height={352}
            loading="lazy"
            src="/images/content/player-tal-forest.webp"
            width={352}
          />
          <Paragraphs items={c.sacrifices.paragraphs} />
        </div>
        <div className="content-wide mt-6">
          <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
            <thead className="max-sm:sr-only">
              <tr className={H4}>
                <th
                  className="w-[18%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.sacrifices.columns.aspect}
                </th>
                <th
                  className="w-[41%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.sacrifices.columns.tactical}
                </th>
                <th
                  className="w-[41%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.sacrifices.columns.real}
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {SACRIFICE_ROW_IDS.map((id) => {
                const row = sacrificeRows[id]!;
                return (
                  <tr
                    className="border-[rgb(47_43_58/0.16)] border-b max-sm:block max-sm:py-3"
                    key={id}
                  >
                    <td
                      className={CELL}
                      data-label={c.sacrifices.columns.aspect.value}
                    >
                      <strong>{row.aspect.value}</strong>
                    </td>
                    <td
                      className={CELL}
                      data-label={c.sacrifices.columns.tactical.value}
                    >
                      <Rich text={row.tactical.value} />
                    </td>
                    <td
                      className={CELL}
                      data-label={c.sacrifices.columns.real.value}
                    >
                      <Rich text={row.real.value} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <ContentFigure
          alt={c.sacrifices.figureAlt.value}
          caption={c.sacrifices.figureCaption.value}
          id={BOTVINNIK_TAL_NF4_FIGURE.id}
        />
        <Paragraphs items={[c.sacrifices.after]} />
      </ArticleSection>

      <ArticleSection heading={c.game.heading} id="famous-game">
        <Paragraphs items={c.game.paragraphs} />
        <ContentFigure
          alt={c.game.figureAlt.value}
          caption={c.game.figureCaption.value}
          id={TAL_SMYSLOV_QXF7_FIGURE.id}
        />
        <BoardIsland
          alt={c.game.replayAlt.value}
          caption={<p className={`mt-1 ${CAPTION}`}>{c.game.replayCaption}</p>}
          fen={START_FEN}
          figure="chess-start"
          mode={{
            kind: "replay",
            moves: talSmyslovMoves(),
            labels: TAL_SMYSLOV_GAME.san,
          }}
          variant="chess"
        />
        <Paragraphs items={[c.game.after]} />
      </ArticleSection>

      <ArticleSection heading={c.tryIt.heading} id="try-it">
        <Paragraphs items={[c.tryIt.intro]} />
        {TAL_PUZZLES.map((puzzle) => {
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
                  ...(puzzle.goal ? { goal: puzzle.goal } : {}),
                }}
                variant="chess"
              />
            </div>
          );
        })}
      </ArticleSection>

      <ArticleSection heading={c.pitfalls.heading} id="pitfalls">
        <div className="flow-root">
          <img
            alt={c.art.scale.value}
            className="float-right mb-2 ml-4 size-28 sm:size-[156px]"
            decoding="async"
            height={352}
            loading="lazy"
            src="/images/content/player-tal-scale.webp"
            width={352}
          />
          <Paragraphs items={[c.pitfalls.intro]} />
        </div>
        <div className="content-wide mt-6 grid gap-5 sm:grid-cols-2">
          {TAL_PITFALL_CARDS.map((card) => {
            const item = pitfallItems[card.id]!;
            return (
              <div
                className={`rounded-2xl border-2 border-dashed p-5 ${CARD_TONE[card.tone]}`}
                key={card.id}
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
                    <h3 className={`${H4} leading-snug`}>{item.title.value}</h3>
                    <p className="mt-0.5 font-cute text-[1rem] text-crayon-red md:text-[1.1rem]">
                      {item.badge.value}
                    </p>
                  </div>
                </div>
                <p className={`mt-3 ${PROSE_SM}`}>
                  <Rich text={item.text.value} />
                </p>
              </div>
            );
          })}
        </div>
      </ArticleSection>

      <QuickAnswers items={c.quick} />

      <ArticleSection heading={c.sources.heading} id="sources">
        <Paragraphs items={[c.sources.intro]} />
        <ol className={`mt-4 list-decimal space-y-3 pl-6 ${PROSE_SM}`}>
          {TAL_SOURCES.map((s) => (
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

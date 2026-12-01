/**
 * /players/chess-prodigies 国际象棋神童与最年轻特级大师 (project threads/73.md),
 * for 8–15 year olds and the parents reading with them: what a GM is, how the
 * youngest-GM record fell, Gukesh becoming the youngest World Champion at 18,
 * six prodigies' childhood stories (piece-icon cards, no portraits/photos),
 * a 29-move replay of 13-year-old Magnus Carlsen vs. Sipke Ernst (2004), two
 * Stockfish-verified 「试一试」 checkmates (Carlsen at 13 & Judit Polgár at 10),
 * practical parent advice, quick answers, and verified sources.
 * Server-rendered (docs/内容页开发.md). Words: chess-prodigies.content.ts;
 * data: src/content/players/chess-prodigies.ts.
 */
import { useIntlayer } from "react-intlayer";
import { CHESS_START_FEN as START_FEN } from "@/content/checkmates/scholars-mate";
import {
  CARLSEN_ERNST_GAME,
  CARLSEN_NG6_FIGURE,
  carlsenErnstMoves,
  GM_RECORD_IDS,
  PRODIGY_CARDS,
  PRODIGY_PUZZLES,
  PRODIGY_SOURCES,
  type ProdigyCard,
} from "@/content/players/chess-prodigies";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { ChessIcon } from "./piece-icons";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";
import { CAPTION, H3, H4, PROSE_SM, SUMMARY } from "./typography";

const PATH = "/players/chess-prodigies";

const CELL =
  "px-3 py-3 max-sm:block max-sm:px-0 max-sm:py-1 max-sm:before:mr-2 max-sm:before:font-cute max-sm:before:text-crayon-red max-sm:before:content-[attr(data-label)]";

const CARD_TONE: Record<ProdigyCard["tone"], string> = {
  yellow: "border-crayon-yellow-line bg-crayon-yellow-light/45",
  blue: "border-crayon-blue-line bg-crayon-blue-light/45",
  green: "border-crayon-green-line bg-crayon-green-light/45",
  red: "border-crayon-red/40 bg-crayon-red/8",
};

const BADGE_TONE: Record<ProdigyCard["tone"], string> = {
  yellow: "border-crayon-yellow-line bg-crayon-yellow-light",
  blue: "border-crayon-blue-line bg-crayon-blue-light",
  green: "border-crayon-green-line bg-crayon-green-light",
  red: "border-crayon-red/50 bg-crayon-red/12",
};

export function ChessProdigiesPage() {
  const c = useIntlayer("chess-prodigies-page");
  const ui = useIntlayer("content-ui");
  const recordRows = c.records.rows as unknown as Record<
    string,
    {
      year: { value: string };
      player: { value: string };
      age: { value: string };
      note: { value: string };
    }
  >;
  const storyItems = c.stories.items as unknown as Record<
    string,
    {
      name: { value: string };
      badge: { value: string };
      text: { value: string };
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

  const toc = [
    { id: "what-is-gm", label: c.whatIsGm.heading.value },
    { id: "records", label: c.records.heading.value },
    { id: "youngest-champion", label: c.champion.heading.value },
    { id: "stories", label: c.stories.heading.value },
    { id: "prodigy-game", label: c.game.heading.value },
    { id: "try-it", label: c.tryIt.heading.value },
    { id: "for-parents", label: c.parents.heading.value },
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
      figures={[CARLSEN_NG6_FIGURE.id, ...PRODIGY_PUZZLES.map((p) => p.figure)]}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.whatIsGm.heading} id="what-is-gm">
        <Paragraphs items={c.whatIsGm.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.records.heading} id="records">
        <Paragraphs items={[c.records.intro]} />
        {/* Phones: each row becomes a card with column labels via data-label. */}
        <div className="content-wide mt-6">
          <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
            <thead className="max-sm:sr-only">
              <tr className={H4}>
                <th
                  className="w-[10%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.records.columns.year}
                </th>
                <th
                  className="w-[26%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.records.columns.player}
                </th>
                <th
                  className="w-[24%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.records.columns.age}
                </th>
                <th
                  className="border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.records.columns.note}
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {GM_RECORD_IDS.map((id) => {
                const row = recordRows[id]!;
                return (
                  <tr
                    className="border-[rgb(47_43_58/0.2)] border-b border-dashed align-top max-sm:block max-sm:py-3"
                    key={id}
                  >
                    <th
                      className="px-3 py-3 text-left font-cute text-[1.15rem] text-crayon-red max-sm:block max-sm:px-0 max-sm:py-0.5 md:text-[1.25rem]"
                      scope="row"
                    >
                      {row.year.value}
                    </th>
                    <td
                      className={`${CELL} font-medium text-ink`}
                      data-label={c.records.columns.player.value}
                    >
                      {row.player.value}
                    </td>
                    <td
                      className={CELL}
                      data-label={c.records.columns.age.value}
                    >
                      {row.age.value}
                    </td>
                    <td
                      className={CELL}
                      data-label={c.records.columns.note.value}
                    >
                      {row.note.value}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <NoteBox title={c.records.afterTitle}>
          {c.records.afterNote.map((p, i) => (
            <p className="mt-2" key={i}>
              <Rich text={p.value} />
            </p>
          ))}
        </NoteBox>
      </ArticleSection>

      <ArticleSection heading={c.champion.heading} id="youngest-champion">
        <Paragraphs items={c.champion.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.stories.heading} id="stories">
        <Paragraphs items={[c.stories.intro]} />
        <div className="content-wide mt-6 grid gap-5 sm:grid-cols-2">
          {PRODIGY_CARDS.map((card) => {
            const item = storyItems[card.id]!;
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
                    <h3 className={`${H4} leading-snug`}>{item.name.value}</h3>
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

      <ArticleSection heading={c.game.heading} id="prodigy-game">
        <Paragraphs items={c.game.paragraphs} />
        <ContentFigure
          alt={c.game.figureAlt.value}
          caption={c.game.figureCaption.value}
          id={CARLSEN_NG6_FIGURE.id}
        />
        <BoardIsland
          alt={c.game.replayAlt.value}
          caption={<p className={`mt-1 ${CAPTION}`}>{c.game.replayCaption}</p>}
          fen={START_FEN}
          figure="chess-start"
          mode={{
            kind: "replay",
            moves: carlsenErnstMoves(),
            labels: CARLSEN_ERNST_GAME.san,
          }}
          variant="chess"
        />
        <Paragraphs items={[c.game.after]} />
      </ArticleSection>

      <ArticleSection heading={c.tryIt.heading} id="try-it">
        <Paragraphs items={[c.tryIt.intro]} />
        {PRODIGY_PUZZLES.map((puzzle) => {
          const w = puzzleWords[puzzle.id]!;
          return (
            <div className="mt-8" id={puzzle.id} key={puzzle.id}>
              <h3 className={H3}>{w.title.value}</h3>
              <p className={`mt-1 font-cute text-[1.15rem] text-crayon-red`}>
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
                }}
                variant="chess"
              />
            </div>
          );
        })}
      </ArticleSection>

      <ArticleSection heading={c.parents.heading} id="for-parents">
        <Paragraphs items={c.parents.paragraphs} />
      </ArticleSection>

      <QuickAnswers items={c.quick} />

      <ArticleSection heading={c.sources.heading} id="sources">
        <Paragraphs items={[c.sources.intro]} />
        <ol className={`mt-4 list-decimal space-y-3 pl-6 ${PROSE_SM}`}>
          {PRODIGY_SOURCES.map((s) => (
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

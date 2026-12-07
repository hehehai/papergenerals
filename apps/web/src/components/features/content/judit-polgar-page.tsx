/**
 * /players/judit-polgar 朱迪特·波尔加与传奇女子国际象棋手 (project threads/91.md),
 * for young learners, parents, and chess beginners: why Judit Polgár is widely
 * regarded as the strongest female chess player in history (2735 peak, World
 * No. 8, beating 11 world champions including Kasparov and Carlsen), the Polgár
 * sisters' home-education story and breaking Fischer's youngest-GM record at
 * 15, a full 42-move replay of Polgár vs. Kasparov (Moscow 2002), two
 * Stockfish-verified 「试一试」 puzzles from Polgár's tournament games, an
 * overview table of six legendary Women's World Champions (Menchik to Ju
 * Wenjun), three takeaways for young players, quick answers, and sources.
 * Server-rendered (docs/内容页开发.md). Words: judit-polgar.content.ts;
 * data: src/content/players/judit-polgar.ts.
 */
import { useIntlayer } from "react-intlayer";
import { CHESS_START_FEN as START_FEN } from "@/content/checkmates/scholars-mate";
import {
  CHAMPION_IDS,
  LESSON_CARDS,
  type LessonCard,
  POLGAR_KASPAROV_FIGURE,
  POLGAR_KASPAROV_GAME,
  POLGAR_PUZZLES,
  POLGAR_SOURCES,
  polgarKasparovMoves,
} from "@/content/players/judit-polgar";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { ChessIcon } from "./piece-icons";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";
import { CAPTION, H3, H4, PROSE_SM, SUMMARY } from "./typography";

const PATH = "/players/judit-polgar";

const CELL =
  "px-3 py-3 max-sm:block max-sm:px-0 max-sm:py-1 max-sm:before:mr-2 max-sm:before:font-cute max-sm:before:text-crayon-red max-sm:before:content-[attr(data-label)]";

const CARD_TONE: Record<LessonCard["tone"], string> = {
  yellow: "border-crayon-yellow-line bg-crayon-yellow-light/45",
  blue: "border-crayon-blue-line bg-crayon-blue-light/45",
  green: "border-crayon-green-line bg-crayon-green-light/45",
};

const BADGE_TONE: Record<LessonCard["tone"], string> = {
  yellow: "border-crayon-yellow-line bg-crayon-yellow-light",
  blue: "border-crayon-blue-line bg-crayon-blue-light",
  green: "border-crayon-green-line bg-crayon-green-light",
};

export function JuditPolgarPage() {
  const c = useIntlayer("judit-polgar-page");
  const ui = useIntlayer("content-ui");
  const championRows = c.champions.rows as unknown as Record<
    string,
    {
      name: { value: string };
      years: { value: string };
      titles: { value: string };
      highlight: { value: string };
    }
  >;
  const lessonItems = c.lessons.items as unknown as Record<
    string,
    {
      title: { value: string };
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
    { id: "why-strongest", label: c.whyStrongest.heading.value },
    { id: "family-and-gm", label: c.family.heading.value },
    { id: "kasparov-game", label: c.game.heading.value },
    { id: "try-it", label: c.tryIt.heading.value },
    { id: "champions", label: c.champions.heading.value },
    { id: "lessons", label: c.lessons.heading.value },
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
        POLGAR_KASPAROV_FIGURE.id,
        ...POLGAR_PUZZLES.map((p) => p.figure),
      ]}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.whyStrongest.heading} id="why-strongest">
        <div className="flow-root">
          <img
            alt={c.art.queen.value}
            className="float-right mb-2 ml-4 size-28 sm:size-[156px]"
            decoding="async"
            height={352}
            loading="lazy"
            src="/images/content/player-polgar-queen.webp"
            width={352}
          />
          <Paragraphs items={c.whyStrongest.paragraphs} />
        </div>
      </ArticleSection>

      <ArticleSection heading={c.family.heading} id="family-and-gm">
        <div className="flow-root">
          <img
            alt={c.art.desk.value}
            className="float-right mb-2 ml-4 size-28 sm:size-[156px]"
            decoding="async"
            height={352}
            loading="lazy"
            src="/images/content/player-polgar-desk.webp"
            width={352}
          />
          <Paragraphs items={c.family.paragraphs} />
        </div>
        <NoteBox title={c.family.championsNoteTitle.value}>
          {c.family.championsNote.map((p, i) => (
            <p className="mt-2" key={i}>
              <Rich text={p.value} />
            </p>
          ))}
        </NoteBox>
      </ArticleSection>

      <ArticleSection heading={c.game.heading} id="kasparov-game">
        <Paragraphs items={c.game.paragraphs} />
        <ContentFigure
          alt={c.game.figureAlt.value}
          caption={c.game.figureCaption.value}
          id={POLGAR_KASPAROV_FIGURE.id}
        />
        <BoardIsland
          alt={c.game.replayAlt.value}
          caption={<p className={`mt-1 ${CAPTION}`}>{c.game.replayCaption}</p>}
          fen={START_FEN}
          figure="chess-start"
          mode={{
            kind: "replay",
            moves: polgarKasparovMoves(),
            labels: POLGAR_KASPAROV_GAME.san,
          }}
          variant="chess"
        />
        <Paragraphs items={[c.game.after]} />
      </ArticleSection>

      <ArticleSection heading={c.tryIt.heading} id="try-it">
        <Paragraphs items={[c.tryIt.intro]} />
        {POLGAR_PUZZLES.map((puzzle) => {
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
                }}
                variant="chess"
              />
            </div>
          );
        })}
      </ArticleSection>

      <ArticleSection heading={c.champions.heading} id="champions">
        <div className="flow-root">
          <img
            alt={c.art.crowns.value}
            className="float-right mb-2 ml-4 size-28 sm:size-[156px]"
            decoding="async"
            height={352}
            loading="lazy"
            src="/images/content/player-polgar-crowns.webp"
            width={352}
          />
          <Paragraphs items={[c.champions.intro]} />
        </div>
        {/* Phones: each row becomes a card with column labels via data-label. */}
        <div className="content-wide mt-6">
          <table className={`w-full border-collapse max-sm:block ${PROSE_SM}`}>
            <thead className="max-sm:sr-only">
              <tr className={H4}>
                <th
                  className="w-[24%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.champions.columns.name}
                </th>
                <th
                  className="w-[22%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.champions.columns.years}
                </th>
                <th
                  className="w-[14%] border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.champions.columns.titles}
                </th>
                <th
                  className="border-[rgb(47_43_58/0.35)] border-b-2 px-3 py-3 text-left"
                  scope="col"
                >
                  {c.champions.columns.highlight}
                </th>
              </tr>
            </thead>
            <tbody className="max-sm:block">
              {CHAMPION_IDS.map((id) => {
                const row = championRows[id]!;
                return (
                  <tr
                    className="border-[rgb(47_43_58/0.16)] border-b max-sm:mb-3 max-sm:block max-sm:rounded-2xl max-sm:border max-sm:bg-white/70 max-sm:p-3"
                    key={id}
                  >
                    <th
                      className={`${CELL} text-left font-bold`}
                      data-label={c.champions.columns.name.value}
                      scope="row"
                    >
                      {row.name.value}
                    </th>
                    <td
                      className={CELL}
                      data-label={c.champions.columns.years.value}
                    >
                      {row.years.value}
                    </td>
                    <td
                      className={`${CELL} font-cute text-crayon-red`}
                      data-label={c.champions.columns.titles.value}
                    >
                      {row.titles.value}
                    </td>
                    <td
                      className={CELL}
                      data-label={c.champions.columns.highlight.value}
                    >
                      <Rich text={row.highlight.value} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <NoteBox title={c.champions.noteTitle.value}>
          {c.champions.note.map((p, i) => (
            <p className="mt-2" key={i}>
              <Rich text={p.value} />
            </p>
          ))}
        </NoteBox>
      </ArticleSection>

      <ArticleSection heading={c.lessons.heading} id="lessons">
        <Paragraphs items={[c.lessons.intro]} />
        <div className="content-wide mt-6 grid gap-5 sm:grid-cols-3">
          {LESSON_CARDS.map((card) => {
            const item = lessonItems[card.id]!;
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
                    <p className="mt-0.5 font-cute text-[1rem] text-crayon-red md:text-[1.05rem]">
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
          {POLGAR_SOURCES.map((s) => (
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

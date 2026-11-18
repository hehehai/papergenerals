/**
 * /history-of-chess 国际象棋的历史 (project threads/57.md), for children and
 * the grown-ups reading with them: a hand-drawn timeline, the story from
 * chaturanga to AlphaZero, four 「古代 vs 今天」 diagrams, the 1475 game of
 * Scachs d'amor (replay + its mating move as a 「试一试」), fun facts, the
 * chess–xiangqi question (open), quick answers and sources. Server-rendered
 * (docs/内容页开发.md). Words: history-chess.content.ts; data:
 * src/content/history-chess.ts.
 */
import { useIntlayer } from "react-intlayer";
import {
  HISTORY_CHESS_SOURCES,
  LOVE_GAME,
  LOVE_PUZZLE,
  loveGameMoves,
  THEN_AND_NOW,
  TIMELINE,
} from "@/content/history-chess";
import { CHESS_START_FEN as START_FEN } from "@/content/checkmates/scholars-mate";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { ChessIcon } from "./piece-icons";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { LINK_CLASS, Paragraphs, Rich } from "./rich-text";
import { CAPTION, H3, H4, PROSE, PROSE_SM, SUMMARY } from "./typography";

const PATH = "/history-of-chess";

/** Bead colours along the line: ancient, medieval, modern. */
const ERA_BEAD = (year: number) =>
  year < 1000
    ? "border-crayon-yellow-line bg-crayon-yellow-light"
    : year < 1800
      ? "border-crayon-green-line bg-crayon-green-light"
      : "border-crayon-blue-line bg-crayon-blue-light";

/**
 * The timeline: one pencil line down the left, a bead with a piece for
 * each event, its date in the cute hand and one sentence. One column on
 * phones; on wide screens two newspaper columns (top to bottom, then the
 * next column), each with its own line, so the order still reads down.
 */
function Timeline() {
  const c = useIntlayer("history-chess-page").timeline;
  const items = c.items as unknown as Record<
    string,
    {
      when: { value: string };
      title: { value: string };
      text: { value: string };
      alt?: { value: string };
    }
  >;
  return (
    <ol
      aria-label={c.label.value}
      className="content-wide mt-8 pl-6 lg:columns-2 lg:gap-x-14"
    >
      {TIMELINE.map((e) => {
        const words = items[e.id]!;
        return (
          <li
            className="relative flow-root break-inside-avoid border-pencil-muted/60 border-l-2 border-dashed pb-6 pl-9"
            key={e.id}
          >
            {e.art && words.alt && (
              <img
                alt={words.alt.value}
                className="float-right mb-1 ml-3 size-24 sm:size-36 lg:size-40"
                decoding="async"
                height={352}
                loading="lazy"
                src={`/images/content/history-chess-${e.id}.webp`}
                width={352}
              />
            )}
            <span
              aria-hidden="true"
              className={`absolute top-0 -left-[1.45rem] flex size-11 items-center justify-center rounded-full border-2 ${ERA_BEAD(e.year)}`}
            >
              <span className="scale-90">
                <ChessIcon type={e.piece} />
              </span>
            </span>
            <p className="font-cute text-[1.15rem] text-crayon-red md:text-[1.25rem]">
              {words.when.value}
            </p>
            <p className={`${H4} leading-snug`}>{words.title.value}</p>
            <p className={`mt-1 ${PROSE_SM}`}>{words.text.value}</p>
          </li>
        );
      })}
    </ol>
  );
}

export function HistoryChessPage() {
  const c = useIntlayer("history-chess-page");
  const ui = useIntlayer("content-ui");
  const figs = c.oldPieces.figures as unknown as Record<
    string,
    { alt: { value: string }; caption: { value: string } }
  >;
  const m = c.madQueen;
  const toc = [
    { id: "timeline", label: c.timeline.heading.value },
    { id: "origin", label: c.origin.heading.value },
    { id: "checkmate", label: c.persia.heading.value },
    { id: "europe", label: c.europe.heading.value },
    { id: "old-pieces", label: c.oldPieces.heading.value },
    { id: "mad-queen", label: m.heading.value },
    { id: "rules", label: c.rules.heading.value },
    { id: "champions", label: c.champions.heading.value },
    { id: "computers", label: c.computers.heading.value },
    { id: "facts", label: c.facts.heading.value },
    { id: "xiangqi", label: c.cousins.heading.value },
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: "sources", label: c.sources.heading.value },
    { id: "next", label: c.next.heading.value },
  ];
  return (
    <ArticleLayout
      about={[gameThing("chess")]}
      byline="history"
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={[...THEN_AND_NOW.map((f) => f.id), LOVE_PUZZLE.figure]}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      <ArticleSection heading={c.timeline.heading} id="timeline">
        <Paragraphs items={[c.timeline.intro]} />
        <Timeline />
      </ArticleSection>

      <ArticleSection heading={c.origin.heading} id="origin">
        <Paragraphs items={c.origin.paragraphs} />
        <NoteBox title={c.origin.legendTitle}>
          {c.origin.legend.map((p, i) => (
            <p className="mt-2" key={i}>
              <Rich text={p.value} />
            </p>
          ))}
        </NoteBox>
      </ArticleSection>

      <ArticleSection heading={c.persia.heading} id="checkmate">
        <Paragraphs items={c.persia.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.europe.heading} id="europe">
        <Paragraphs items={c.europe.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.oldPieces.heading} id="old-pieces">
        <Paragraphs items={[c.oldPieces.intro]} />
        <div className="content-wide mt-2 grid gap-x-8 sm:grid-cols-2">
          {THEN_AND_NOW.map((f) => (
            <ContentFigure
              alt={figs[f.id]!.alt.value}
              caption={figs[f.id]!.caption.value}
              id={f.id}
              key={f.id}
            />
          ))}
        </div>
        <Paragraphs items={c.oldPieces.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={m.heading} id="mad-queen">
        <Paragraphs items={m.paragraphs} />
        <BoardIsland
          alt={m.replayAlt.value}
          caption={<p className={`mt-1 ${CAPTION}`}>{m.replayCaption}</p>}
          fen={START_FEN}
          figure="chess-start"
          mode={{
            kind: "replay",
            moves: loveGameMoves(),
            labels: LOVE_GAME.san,
          }}
          variant="chess"
        />
        <h3 className={`mt-10 ${H3}`}>
          {ui.island.tryTitle} · {m.puzzle.prompt}
        </h3>
        <Paragraphs items={[m.puzzle.intro]} />
        <BoardIsland
          alt={m.puzzle.alt.value}
          caption={
            <details className={`mt-1 ${PROSE_SM}`}>
              <summary className={SUMMARY}>
                {c.hintLabel} / {c.answerLabel}
              </summary>
              <p className="mt-1">
                {c.hintLabel}
                {ui.colon}
                {m.puzzle.hint}
              </p>
              <p>
                {c.answerLabel}
                {ui.colon}
                <strong>21. {LOVE_PUZZLE.san}</strong>
              </p>
            </details>
          }
          fen={LOVE_PUZZLE.fen}
          figure={LOVE_PUZZLE.figure}
          mode={{
            kind: "puzzle",
            solution: LOVE_PUZZLE.solution,
            answer: LOVE_PUZZLE.san,
          }}
          variant="chess"
        />
        <Paragraphs items={[m.puzzle.more, ...m.after]} />
      </ArticleSection>

      <ArticleSection heading={c.rules.heading} id="rules">
        <Paragraphs items={c.rules.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.champions.heading} id="champions">
        <Paragraphs items={c.champions.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.computers.heading} id="computers">
        <Paragraphs items={c.computers.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.facts.heading} id="facts">
        <ul
          className={`mt-4 list-disc space-y-3 pl-6 marker:text-crayon-red ${PROSE}`}
        >
          {c.facts.items.map((item, i) => (
            <li key={i}>
              <Rich text={item.value} />
            </li>
          ))}
        </ul>
      </ArticleSection>

      <ArticleSection heading={c.cousins.heading} id="xiangqi">
        <Paragraphs items={c.cousins.paragraphs} />
      </ArticleSection>

      <QuickAnswers items={c.quick} />

      <ArticleSection heading={c.sources.heading} id="sources">
        <Paragraphs items={[c.sources.intro]} />
        <ol className={`mt-4 list-decimal space-y-3 pl-6 ${PROSE_SM}`}>
          {HISTORY_CHESS_SOURCES.map((s) => (
            <li id={`source-${s.id}`} key={s.id} lang="en">
              <a
                className={`${LINK_CLASS} [overflow-wrap:anywhere]`}
                href={s.url}
                rel="noopener"
                target="_blank"
              >
                {s.text}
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

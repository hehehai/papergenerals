/**
 * /openings/xiangqi 象棋开局入门 (第五批, project threads/64.md): the three
 * jobs of the opening, old sayings (with sources) and our own rhyme, the
 * Central Cannon, Screen Horses (replay + why each move), Elephant and
 * Pawn openings, three beginner traps (two 「试一试」 boards and a replay),
 * how to practise, quick answers. Server-rendered (docs/内容页开发.md).
 * Lines and pictures: src/content/openings/xiangqi.ts; words:
 * openings-xiangqi.content.ts.
 */
import type { Move } from "@papergenerals/game";
import type { ReactNode } from "react";
import { useIntlayer, useLocale } from "react-intlayer";
import {
  CENTER_PAWN_LINE,
  lineMoves,
  moveLabel,
  PAWN_TRAP_PUZZLE,
  ROOK_TRAP_PUZZLE,
  SCREEN_HORSES_LINE,
  XIANGQI_OPENING_ALL_FIGURES,
  XIANGQI_START,
  xiangqiLabels,
} from "@/content/openings/xiangqi";
import type { Puzzle } from "@/content/types";
import { toLocale } from "@/lib/i18n";
import { gameThing } from "@/lib/json-ld";
import { ArticleLayout, ArticleSection, NoteBox } from "./article-layout";
import { BoardIsland } from "./board-island";
import { ContentFigure } from "./content-figure";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { Paragraphs, Rich } from "./rich-text";
import { H3, PROSE, PROSE_SM, SUMMARY } from "./typography";

const PATH = "/openings/xiangqi";

/** Pictures after how many paragraphs of a section. */
const PLACES: Record<string, { after: number; figure: string }[]> = {
  "central-cannon": [{ after: 1, figure: "xq-opening-central-cannon" }],
  "screen-horses": [{ after: 1, figure: "xq-opening-screen-horses" }],
  elephant: [{ after: 1, figure: "xq-opening-elephant" }],
  pawn: [{ after: 1, figure: "xq-opening-pawn" }],
};

type Text = { value: string };
type FigureWords = { alt: Text; caption: ReactNode };
type PuzzleWords = {
  prompt: ReactNode;
  alt: Text;
  hint: ReactNode;
  explain: ReactNode;
};

export function OpeningsXiangqiPage() {
  const c = useIntlayer("openings-xiangqi-page");
  const ui = useIntlayer("content-ui");
  const locale = toLocale(useLocale().locale);
  const figureText = c.figures as unknown as Record<string, FigureWords>;
  const puzzleText = c.puzzles as unknown as Record<string, PuzzleWords>;
  const toc: { id: string; label: string }[] = c.sections.map((s) => ({
    id: String(s.id),
    label: String(s.heading.value),
  }));
  // 「快问快答」 and the sources go before 「接下来」 (after the sections).
  toc.push(
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: "sources", label: c.sources.heading.value },
    { id: "next", label: c.next.heading.value }
  );

  const figure = (id: string) => (
    <ContentFigure
      alt={figureText[id]!.alt.value}
      caption={figureText[id]!.caption}
      id={id}
      key={id}
    />
  );

  const replay = (
    key: string,
    alt: string,
    moves: Move[],
    labels: string[]
  ) => (
    <BoardIsland
      alt={alt}
      fen={XIANGQI_START}
      figure="xiangqi-start"
      key={key}
      mode={{ kind: "replay", moves, labels }}
      variant="xiangqi"
    />
  );

  const tryIt = (puzzle: Puzzle) => {
    const words = puzzleText[puzzle.id]!;
    const answer = moveLabel(puzzle.fen, puzzle.solution[0]!, locale);
    return (
      <div id={puzzle.id} key={puzzle.id}>
        <h4 className={`mt-8 ${H3}`}>
          {ui.island.tryTitle} · {words.prompt}
        </h4>
        <BoardIsland
          alt={words.alt.value}
          caption={
            <details className={`mt-1 ${PROSE_SM}`}>
              <summary className={SUMMARY}>
                {c.puzzles.hintLabel} / {c.puzzles.answerLabel}
              </summary>
              <p className="mt-1">
                {c.puzzles.hintLabel}
                {ui.colon}
                {words.hint}
              </p>
              <p>
                {c.puzzles.answerLabel}
                {ui.colon}
                <strong>{answer}</strong>
              </p>
              <p className="mt-1 text-left">{words.explain}</p>
            </details>
          }
          fen={puzzle.fen}
          figure={puzzle.id}
          mode={{
            kind: "puzzle",
            solution: puzzle.solution,
            answer,
            goal: "material",
          }}
          variant="xiangqi"
        />
      </div>
    );
  };

  /** A section's paragraphs with its pictures in between. */
  const body = (id: string, paragraphs: readonly Text[]) => {
    const out: ReactNode[] = [];
    let from = 0;
    for (const place of PLACES[id] ?? []) {
      out.push(
        <Paragraphs
          items={paragraphs.slice(from, place.after)}
          key={`p${from}`}
        />,
        figure(place.figure)
      );
      from = place.after;
    }
    out.push(<Paragraphs items={paragraphs.slice(from)} key="rest" />);
    return out;
  };

  const sh = c.screenHorses;
  const traps = c.trapItems;

  /** What goes after a section's paragraphs. */
  const extra: Record<string, ReactNode> = {
    "three-jobs": (
      <NoteBox title={c.notationTitle} tone="blue">
        <p className="mt-1">
          <Rich text={c.notation.value} />
        </p>
      </NoteBox>
    ),
    sayings: (
      <>
        <dl className="mt-6 space-y-6">
          {c.sayingsList.map((s) => (
            <div key={String(s.id)}>
              <dt className={H3}>{s.saying}</dt>
              <dd className={`mt-2 ${PROSE}`}>
                <Rich text={s.meaning.value} />
              </dd>
            </div>
          ))}
        </dl>
        <NoteBox title={c.rhyme.title}>
          <p className="mt-1">{c.rhyme.note}</p>
          <p className="mt-3 font-cute text-[1.25rem] text-ink leading-relaxed md:text-[1.4rem]">
            {c.rhyme.lines.map((l, i) => (
              <span className="block" key={i}>
                {l}
              </span>
            ))}
          </p>
        </NoteBox>
      </>
    ),
    "screen-horses": (
      <>
        {replay(
          "replay-screen",
          sh.replayAlt.value,
          lineMoves(SCREEN_HORSES_LINE),
          xiangqiLabels(SCREEN_HORSES_LINE, locale)
        )}
        <h3 className={`mt-10 ${H3}`}>{sh.movesTitle}</h3>
        <ol className={`mt-2 space-y-3 ${PROSE}`}>
          {sh.moves.map((m, i) => (
            <li key={i}>
              <Rich text={m.value} />
            </li>
          ))}
        </ol>
        <Paragraphs items={[sh.after]} />
      </>
    ),
    traps: (
      <>
        <h3 className={`mt-10 ${H3}`} id="trap-chariot">
          {traps.chariot.heading}
        </h3>
        <Paragraphs items={traps.chariot.paragraphs} />
        {figure("xq-opening-early-chariot")}
        <Paragraphs items={[traps.chariot.after]} />
        {tryIt(ROOK_TRAP_PUZZLE)}

        <h3 className={`mt-14 ${H3}`} id="trap-pawn">
          {traps.pawn.heading}
        </h3>
        <Paragraphs items={traps.pawn.paragraphs} />
        <Paragraphs items={[traps.pawn.after]} />
        {tryIt(PAWN_TRAP_PUZZLE)}

        <h3 className={`mt-14 ${H3}`} id="trap-center">
          {traps.center.heading}
        </h3>
        <Paragraphs items={traps.center.paragraphs.slice(0, 1)} />
        {replay(
          "replay-center",
          traps.center.replayAlt.value,
          lineMoves(CENTER_PAWN_LINE),
          xiangqiLabels(CENTER_PAWN_LINE, locale)
        )}
        <Paragraphs items={traps.center.paragraphs.slice(1)} />
      </>
    ),
  };

  return (
    <ArticleLayout
      about={[gameThing("xiangqi")]}
      byline="pikafish"
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={XIANGQI_OPENING_ALL_FIGURES.map((f) => f.id)}
      lead={<Rich text={c.lead.value} />}
      path={PATH}
      title={c.title.value}
      toc={toc}
    >
      {c.sections.map((s) => {
        const id = String(s.id);
        return (
          <ArticleSection heading={s.heading} id={id} key={id}>
            {body(id, s.paragraphs)}
            {extra[id]}
          </ArticleSection>
        );
      })}

      <QuickAnswers items={c.quick} />

      <ArticleSection heading={c.sources.heading} id="sources">
        <Paragraphs items={c.sources.paragraphs} />
      </ArticleSection>

      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}

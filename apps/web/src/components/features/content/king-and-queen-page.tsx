/**
 * /endgames/chess/king-and-queen 王后杀单王 (fourth batch, project
 * threads/50.md): the four steps (a picture each), the whole method as a
 * replay, the stalemate traps and three mate-in-one 「试一试」, positions to
 * play on against the computer, 快问快答. Data:
 * src/content/endgames/king-and-queen.ts.
 */
import type { ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import { LocalizedLink } from "@/components/i18n/localized-link";
import {
  KQK_FIGURES,
  KQK_LINE,
  KQK_PRACTICE,
  KQK_PUZZLES,
  kqkLineMoves,
} from "@/content/endgames/king-and-queen";
import { gameThing } from "@/lib/json-ld";
import { cn } from "@/lib/utils";
import { aiLinkRel, aiSearch } from "./ai-link";
import { ArticleLayout, ArticleSection } from "./article-layout";
import { BoardIsland, ISLAND_BUTTON } from "./board-island";
import { ContentFigure } from "./content-figure";
import { QUICK_ANSWERS_ID, QuickAnswers } from "./quick-answers";
import { Paragraphs, Rich } from "./rich-text";
import { CAPTION, H3, H4, PROSE_SM, SUMMARY } from "./typography";

type FigureKey = keyof typeof KQK_FIGURES;
type PuzzleKey = keyof typeof KQK_PUZZLES;

/** What each section shows, and after how many of its paragraphs. */
type Item =
  | { after: number; figures: FigureKey[] }
  | { after: number; puzzles: PuzzleKey[] }
  | { after: number; replay: true }
  | { after: number; practice: true };
const PLACES: Record<string, Item[]> = {
  knight: [{ after: 1, figures: ["knight"] }],
  follow: [{ after: 1, figures: ["push"] }],
  hold: [{ after: 1, figures: ["hold"] }],
  mate: [
    { after: 2, figures: ["mateNext", "mateEdge"] },
    { after: 2, puzzles: ["next"] },
  ],
  replay: [{ after: 1, replay: true }],
  stalemate: [
    { after: 1, figures: ["stalemateCorner", "stalemateEdge"] },
    { after: 3, puzzles: ["edge", "corner"] },
  ],
  practice: [{ after: 1, practice: true }],
};

export function KingAndQueenPage() {
  const c = useIntlayer("king-and-queen-page");
  const ui = useIntlayer("content-ui");
  const toc = [
    ...c.sections.map((s) => ({ id: String(s.id), label: s.heading.value })),
    { id: QUICK_ANSWERS_ID, label: ui.quickAnswers.value },
    { id: "next", label: c.next.heading.value },
  ];

  const figure = (key: FigureKey) => {
    const words = c.figures[key];
    return (
      <ContentFigure
        alt={words.alt.value}
        caption={words.caption}
        id={KQK_FIGURES[key].id}
        key={key}
      />
    );
  };

  const puzzle = (key: PuzzleKey) => {
    const p = KQK_PUZZLES[key];
    const words = c.puzzles[key];
    return (
      <div id={p.id} key={key}>
        <h3 className={`mt-10 ${H3}`}>{words.title}</h3>
        <BoardIsland
          alt={words.alt.value}
          caption={
            <details className={`mt-1 ${PROSE_SM}`}>
              <summary className={SUMMARY}>
                {c.hintLabel} / {c.answerLabel}
              </summary>
              <p className="mt-1">
                {c.hintLabel}
                {ui.colon}
                {words.hint}
              </p>
              <p>
                {c.answerLabel}
                {ui.colon}
                <strong>{p.san}</strong>
              </p>
            </details>
          }
          fen={p.fen}
          figure={p.id}
          mode={{ kind: "puzzle", solution: p.solution, answer: p.san }}
          variant="chess"
        />
      </div>
    );
  };

  const replay = () => (
    <div key="replay">
      <h3 className={`mt-10 ${H3}`}>{c.replay.title}</h3>
      <BoardIsland
        alt={c.replay.alt.value}
        fen={KQK_LINE.figure.fen}
        figure={KQK_LINE.figure.id}
        mode={{
          kind: "replay",
          moves: kqkLineMoves(),
          labels: [...KQK_LINE.san],
        }}
        variant="chess"
      />
    </div>
  );

  const practice = () =>
    KQK_PRACTICE.map((p) => {
      const words = c.practice[p.id];
      return (
        <div className="mx-auto mt-10 max-w-[600px]" key={p.id}>
          <h3 className={H4}>{words.title}</h3>
          <p className={`mt-1 ${PROSE_SM}`}>{words.text}</p>
          <ContentFigure
            alt={c.practice.alt.value}
            className="mt-4"
            id={p.figure.id}
          />
          <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
            <span className={CAPTION}>
              {c.practice.fastest({ n: String(p.mateIn) })}
            </span>
            <LocalizedLink
              className={cn(ISLAND_BUTTON, "text-crayon-blue")}
              data-testid="practice-ai"
              rel={aiLinkRel()}
              search={aiSearch("chess", p.figure.fen, "r")}
              to="/ai"
            >
              {ui.island.continueAi}
            </LocalizedLink>
          </div>
        </div>
      );
    });

  return (
    <ArticleLayout
      byline="tablebase"
      about={[gameThing("chess")]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={Object.values(KQK_FIGURES).map((f) => f.id)}
      lead={<Rich text={c.lead.value} />}
      path="/endgames/chess/king-and-queen"
      title={c.title.value}
      toc={toc}
    >
      {c.sections.map((s) => {
        const id = String(s.id);
        const items = PLACES[id] ?? [];
        let shown = 0;
        const out = items.map((item, i) => {
          const before = s.paragraphs.slice(shown, item.after);
          shown = Math.max(shown, item.after);
          let body: ReactNode = null;
          if ("figures" in item)
            body =
              item.figures.length > 1 ? (
                <div className="content-wide mt-2 grid gap-x-8 sm:grid-cols-2">
                  {item.figures.map(figure)}
                </div>
              ) : (
                item.figures.map(figure)
              );
          else if ("puzzles" in item) body = item.puzzles.map(puzzle);
          else if ("replay" in item) body = replay();
          else body = practice();
          return (
            <div key={i}>
              <Paragraphs items={before} />
              {body}
            </div>
          );
        });
        return (
          <ArticleSection heading={s.heading} id={id} key={id}>
            {out}
            <Paragraphs items={s.paragraphs.slice(shown)} />
          </ArticleSection>
        );
      })}
      <QuickAnswers items={c.quick} />
      <ArticleSection heading={c.next.heading} id="next">
        <Paragraphs items={c.next.paragraphs} />
      </ArticleSection>
    </ArticleLayout>
  );
}

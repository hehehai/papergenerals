/**
 * /endgames/chess/king-and-rook 车王杀单王: the box method in four steps
 * (a picture each), the mate and two don't-stalemate 「试一试」, positions to
 * play on against the computer (a picture and the /ai link), and king and
 * queen. Data: src/content/endgames/king-and-rook.ts.
 */
import type { ReactNode } from "react";
import { useIntlayer } from "react-intlayer";
import { LocalizedLink } from "@/components/i18n/localized-link";
import {
  KQK_PRACTICE,
  KRK_FIGURES,
  KRK_PRACTICE,
  KRK_PUZZLES,
} from "@/content/endgames/king-and-rook";
import type { Figure } from "@/content/types";
import { gameThing } from "@/lib/json-ld";
import { cn } from "@/lib/utils";
import { aiLinkRel, aiSearch } from "./ai-link";
import { ArticleLayout, ArticleSection } from "./article-layout";
import { BoardIsland, ISLAND_BUTTON } from "./board-island";
import { ContentFigure } from "./content-figure";
import { Paragraphs, Rich } from "./rich-text";
import { CAPTION, H3, H4, PROSE_SM, SUMMARY } from "./typography";

type FigureKey = keyof typeof KRK_FIGURES;
type PuzzleKey = keyof typeof KRK_PUZZLES;

/** What each section shows, and after how many of its paragraphs. */
type Item =
  | { after: number; figures: FigureKey[] }
  | { after: number; puzzle: PuzzleKey }
  | { after: number; practice: "rook" | "queen" };
const PLACES: Record<string, Item[]> = {
  basics: [{ after: 3, figures: ["mateEdge", "mateCorner"] }],
  box: [{ after: 1, figures: ["box"] }],
  king: [{ after: 1, figures: ["king"] }],
  shrink: [{ after: 1, figures: ["shrink"] }],
  wait: [{ after: 1, figures: ["wait"] }],
  mate: [{ after: 1, puzzle: "mate" }],
  stalemate: [
    { after: 2, figures: ["stalemate"] },
    { after: 3, puzzle: "rookStalemate" },
  ],
  practice: [{ after: 1, practice: "rook" }],
  queen: [
    { after: 2, figures: ["queenBox"] },
    { after: 3, figures: ["queenStalemate"] },
    { after: 3, puzzle: "queenStalemate" },
    { after: 3, practice: "queen" },
  ],
};

export function KingAndRookPage() {
  const c = useIntlayer("king-and-rook-page");
  const ui = useIntlayer("content-ui");
  const toc = c.sections.map((s) => ({
    id: String(s.id),
    label: s.heading.value,
  }));

  const figure = (key: FigureKey) => {
    const words = c.figures[key as keyof typeof c.figures];
    return (
      <ContentFigure
        alt={words.alt.value}
        caption={words.caption}
        id={KRK_FIGURES[key].id}
        key={key}
      />
    );
  };

  const puzzle = (key: PuzzleKey) => {
    const p = KRK_PUZZLES[key];
    const words = c.puzzles[key];
    return (
      <div key={key}>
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

  /** A practice position: its picture, a line, the /ai link. */
  const practice = (
    id: keyof typeof c.practice & ("easy" | "middle" | "full" | "queen"),
    fig: Figure,
    mateIn: number,
    piece: "rook" | "queen"
  ) => {
    const words = c.practice[id];
    return (
      <div className="mx-auto mt-10 max-w-[600px]" key={id}>
        <h3 className={H4}>{words.title}</h3>
        <p className={`mt-1 ${PROSE_SM}`}>{words.text}</p>
        <ContentFigure
          alt={
            c.practice.alt({
              piece: (piece === "rook"
                ? c.practice.rook
                : c.practice.queenPiece
              ).value,
            }).value
          }
          className="mt-4"
          id={fig.id}
        />
        <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
          <span className={CAPTION}>
            {c.practice.fastest({ n: String(mateIn) })}
          </span>
          <LocalizedLink
            className={cn(ISLAND_BUTTON, "text-crayon-blue")}
            data-testid="practice-ai"
            rel={aiLinkRel()}
            search={aiSearch("chess", fig.fen, "r")}
            to="/ai"
          >
            {ui.island.continueAi}
          </LocalizedLink>
        </div>
      </div>
    );
  };

  return (
    <ArticleLayout
      byline="tablebase"
      about={[gameThing("chess")]}
      crumbs={[
        { name: ui.crumbs.home.value, path: "/" },
        { name: ui.crumbs.learn.value, path: "/learn" },
      ]}
      description={c.meta.description.value}
      figures={Object.values(KRK_FIGURES).map((f) => f.id)}
      lead={<Rich text={c.lead.value} />}
      path="/endgames/chess/king-and-rook"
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
          else if ("puzzle" in item) body = puzzle(item.puzzle);
          else if (item.practice === "rook")
            body = KRK_PRACTICE.map((p) =>
              practice(p.id, p.figure, p.mateIn, "rook")
            );
          else
            body = practice(
              "queen",
              KQK_PRACTICE.figure,
              KQK_PRACTICE.mateIn,
              "queen"
            );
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
    </ArticleLayout>
  );
}
